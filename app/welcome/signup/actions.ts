"use server";
// Public Server Action for the online sign-up form. It saves into the same
// tables the front desk uses (Neighbor, Enrollment, Proxy, Neighbor_Cultures)
// through the same createHousehold function, so the rules are identical.
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createHousehold, friendlyDbError, RenewError, renewFromKiosk } from "@/lib/data/households";

const count = z.number().int().min(0).max(30);

const signupSchema = z.object({
  fname: z.string().trim().min(1).max(60),
  lname: z.string().trim().max(60),
  phone: z.string().refine((v) => v.replace(/\D/g, "").length === 10),
  zipcode: z.string().trim().refine((v) => v === "" || /^\d{5}$/.test(v)),
  num_children: count,
  num_adults: count,
  num_seniors: count,
  proxies: z.array(z.object({ fname: z.string().trim().max(60), lname: z.string().trim().max(60) })).max(4),
  cultureIds: z.array(z.number().int().positive()).max(20),
  immunocomp: z.boolean(),
  // All five self-declarations on the TEFAP form must be accepted.
  declarations: z.array(z.literal(true)).length(5),
});

export type SignupInput = z.input<typeof signupSchema>;
export type SignupResult =
  | { ok: true; name: string; phone: string }
  | {
      ok: false;
      code: "name" | "phone" | "zip" | "people" | "declare" | "phone_taken" | "name_mismatch" | "already_current" | "not_found" | "error";
    };

export async function signupAction(input: SignupInput): Promise<SignupResult> {
  const parsed = signupSchema.safeParse(input);
  if (!parsed.success) {
    const field = String(parsed.error.issues[0].path[0]);
    const code =
      field === "fname" ? "name" : field === "phone" ? "phone" : field === "zipcode" ? "zip" : field === "declarations" ? "declare" : "error";
    return { ok: false, code };
  }
  const d = parsed.data;
  if (d.num_children + d.num_adults + d.num_seniors === 0) return { ok: false, code: "people" };

  const digits = d.phone.replace(/\D/g, "");
  const phone = `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;

  try {
    await createHousehold({
      fname: d.fname,
      lname: d.lname || null,
      phone_no: phone,
      immunocomp: d.immunocomp,
      enrollment: {
        num_children: d.num_children,
        num_adults: d.num_adults,
        num_seniors: d.num_seniors,
        zipcode: d.zipcode || null,
      },
      cultureIds: d.cultureIds,
      proxies: d.proxies.filter((p) => p.fname && p.lname),
    });
    revalidatePath("/households");
    revalidatePath("/dashboard");
    return { ok: true, name: d.lname ? `${d.fname} ${d.lname[0]}.` : d.fname, phone };
  } catch (error) {
    if (friendlyDbError(error)?.includes("phone")) return { ok: false, code: "phone_taken" };
    console.error(error);
    return { ok: false, code: "error" };
  }
}

/** Renew an expired household from the kiosk: new Enrollment row, same household_id. */
export async function renewAction(input: SignupInput): Promise<SignupResult> {
  const parsed = signupSchema.safeParse(input);
  if (!parsed.success) {
    const field = String(parsed.error.issues[0].path[0]);
    const code = field === "fname" ? "name" : field === "zipcode" ? "zip" : field === "declarations" ? "declare" : "error";
    return { ok: false, code };
  }
  const d = parsed.data;
  if (d.num_children + d.num_adults + d.num_seniors === 0) return { ok: false, code: "people" };

  try {
    const household = await renewFromKiosk({
      phone: d.phone,
      fname: d.fname,
      enrollment: { num_children: d.num_children, num_adults: d.num_adults, num_seniors: d.num_seniors, zipcode: d.zipcode || null },
      proxies: d.proxies.filter((p) => p.fname && p.lname),
      cultureIds: d.cultureIds,
      immunocomp: d.immunocomp,
    });
    revalidatePath("/households");
    revalidatePath("/dashboard");
    const digits = d.phone.replace(/\D/g, "");
    return {
      ok: true,
      name: household.lname ? `${household.fname} ${household.lname[0]}.` : household.fname,
      phone: `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`,
    };
  } catch (error) {
    if (error instanceof RenewError) return { ok: false, code: error.code };
    console.error(error);
    return { ok: false, code: "error" };
  }
}
