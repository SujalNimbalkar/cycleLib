import { PageHeader } from "@/components/common/page-header";
import { PrintButton } from "@/components/common/print-button";
import { QrLabel } from "@/components/qr/qr-label";
import { listBicycles } from "@/lib/services/bicycles.service";
import { requireUser } from "@/lib/firebase/session";

export default async function BicycleLabelsPage() {
  const user = await requireUser();
  const bicycles = await listBicycles(user.schoolId);

  return (
    <div>
      <div className="no-print">
        <PageHeader
          title="Print QR labels"
          description={`${bicycles.length} label${bicycles.length === 1 ? "" : "s"} ready to print.`}
          actions={<PrintButton label="Print all labels" />}
        />
      </div>
      <div className="flex flex-wrap gap-4">
        {bicycles.map((bicycle) => (
          <QrLabel key={bicycle.bicycleId} bicycle={bicycle} />
        ))}
      </div>
    </div>
  );
}
