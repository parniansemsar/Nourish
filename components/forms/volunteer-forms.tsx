"use client";
import { addVolunteerAction, logHoursAction } from "@/app/actions";
import { ActionForm, Field, Input } from "@/components/form";

export function LogHoursForm({ today }: { today: string }) {
  return (
    <ActionForm action={logHoursAction} submitLabel="Log hours" className="p-5">
      <Field label="Volunteer phone" hint="Try 651-555-0125 (Noah)">
        <Input name="phone" required inputMode="tel" placeholder="651-555-0121" />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Date">
          <Input name="date" type="date" required defaultValue={today} max={today} />
        </Field>
        <Field label="Hours">
          <Input name="hours" type="number" step="0.5" min="0.5" max="16" required defaultValue="3" />
        </Field>
      </div>
    </ActionForm>
  );
}

export function AddVolunteerForm() {
  return (
    <ActionForm action={addVolunteerAction} submitLabel="Add volunteer" className="p-5">
      <div className="grid grid-cols-2 gap-3">
        <Field label="First name">
          <Input name="fname" required />
        </Field>
        <Field label="Last name">
          <Input name="lname" />
        </Field>
      </div>
      <Field label="Phone">
        <Input name="phone_num" required inputMode="tel" placeholder="651-555-0130" />
      </Field>
      <Field label="Email">
        <Input name="email" type="email" placeholder="name@example.com" />
      </Field>
    </ActionForm>
  );
}
