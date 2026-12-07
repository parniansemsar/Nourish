import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { Apple, Globe2 } from "lucide-react";
import { getFoodCultureMatrix } from "@/lib/data/operations";
import { Card, CardHeader, PageHeader, Skeleton } from "@/components/ui";
import { AddCultureForm, AddFoodForm, FoodCultureMatrix } from "@/components/forms/food-forms";

export const metadata: Metadata = { title: "Foods & cultures" };

export default function FoodsPage() {
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader eyebrow="Culturally connected food · Fighting Hunger. Feeding Hope." title="Foods & cultures">
        Link foods to the cultures they are part of. Check-in uses these links to suggest foods each household may want.
      </PageHeader>
      <Suspense fallback={<Skeleton className="h-96" />}>
        <FoodsView />
      </Suspense>
    </div>
  );
}

async function FoodsView() {
  await connection();
  const matrix = await getFoodCultureMatrix();
  return (
    <div className="space-y-6">
      <FoodCultureMatrix {...matrix} />
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader title="Add a food" icon={<Apple className="size-4 text-berry-500" aria-hidden />} />
          <AddFoodForm />
        </Card>
        <Card>
          <CardHeader title="Add a culture" icon={<Globe2 className="size-4 text-berry-500" aria-hidden />} />
          <AddCultureForm />
        </Card>
      </div>
      <p className="text-xs text-muted">Sample food–culture links are for demonstration and are not validated cultural findings.</p>
    </div>
  );
}
