import { PageHeader } from "@/components/common/page-header";
import { MaintenanceForm } from "@/components/maintenance/maintenance-form";

export default function NewMaintenancePage() {
  return (
    <div>
      <PageHeader title="Report damage" description="Create a maintenance record for a bicycle." />
      <MaintenanceForm />
    </div>
  );
}
