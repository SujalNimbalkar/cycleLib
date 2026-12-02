import { notFound } from "next/navigation";
import { PageHeader } from "@/components/common/page-header";
import { BicycleForm } from "@/components/bicycles/bicycle-form";
import { getBicycleById } from "@/lib/services/bicycles.service";
import { requireUser } from "@/lib/firebase/session";

export default async function EditBicyclePage({
  params,
}: {
  params: Promise<{ bicycleId: string }>;
}) {
  const user = await requireUser();
  const { bicycleId } = await params;
  const bicycle = await getBicycleById(user.schoolId, bicycleId);
  if (!bicycle) notFound();

  return (
    <div>
      <PageHeader title={`Edit ${bicycle.bicycleId}`} description={`${bicycle.brand} ${bicycle.model}`} />
      <BicycleForm bicycle={bicycle} />
    </div>
  );
}
