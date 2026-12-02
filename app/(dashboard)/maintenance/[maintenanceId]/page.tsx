import { notFound } from "next/navigation";
import { PageHeader } from "@/components/common/page-header";
import { StatusBadge } from "@/components/common/status-badge";
import { PhotoUpload } from "@/components/maintenance/photo-upload";
import { RepairDetailForm } from "@/components/maintenance/repair-detail-form";
import { Card, CardContent } from "@/components/ui/card";
import { getMaintenanceById } from "@/lib/services/maintenance.service";
import { getBicycleById } from "@/lib/services/bicycles.service";
import { formatDate } from "@/lib/utils/date";
import { requireUser } from "@/lib/firebase/session";

export default async function MaintenanceDetailPage({
  params,
}: {
  params: Promise<{ maintenanceId: string }>;
}) {
  const user = await requireUser();
  const { maintenanceId } = await params;
  const record = await getMaintenanceById(user.schoolId, maintenanceId);
  if (!record) notFound();

  const bicycle = await getBicycleById(user.schoolId, record.bicycleId);

  return (
    <div>
      <PageHeader
        title={`${record.category} — ${record.bicycleId}`}
        description={bicycle ? `${bicycle.brand} ${bicycle.model} · ${bicycle.location}` : undefined}
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">Reported {formatDate(record.reportedDate)}</p>
              <StatusBadge status={record.status} />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Description</p>
              <p className="text-sm">{record.description}</p>
            </div>
            {record.notes && (
              <div>
                <p className="text-xs text-muted-foreground">Notes</p>
                <p className="text-sm">{record.notes}</p>
              </div>
            )}

            <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
              <PhotoUpload maintenanceId={record.maintenanceId} kind="before" photos={record.photographs.before} />
              <PhotoUpload maintenanceId={record.maintenanceId} kind="after" photos={record.photographs.after} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <RepairDetailForm record={record} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
