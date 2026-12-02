import { PageHeader } from "@/components/common/page-header";
import { BicycleForm } from "@/components/bicycles/bicycle-form";

export default function NewBicyclePage() {
  return (
    <div>
      <PageHeader title="Register bicycle" description="Add a new bicycle to the fleet." />
      <BicycleForm />
    </div>
  );
}
