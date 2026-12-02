import { AlertTriangle, CheckCircle2, IndianRupee, Plus } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { LinkButton } from "@/components/common/link-button";
import { MaintenanceFilters } from "@/components/maintenance/maintenance-filters";
import { MaintenanceTable } from "@/components/maintenance/maintenance-table";
import { StatCard } from "@/components/dashboard/stat-card";
import {
  getMaintenanceDashboardStats,
  listMaintenance,
} from "@/lib/services/maintenance.service";
import { maintenanceFilterSchema } from "@/lib/validations/maintenance.schema";
import { requireUser } from "@/lib/firebase/session";

export default async function MaintenancePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const filters = maintenanceFilterSchema.parse({
    search: typeof params.search === "string" ? params.search : undefined,
    status: typeof params.status === "string" ? params.status : undefined,
    category: typeof params.category === "string" ? params.category : undefined,
  });

  const [records, stats] = await Promise.all([
    listMaintenance(user.schoolId, filters),
    getMaintenanceDashboardStats(user.schoolId),
  ]);

  return (
    <div>
      <PageHeader
        title="Maintenance"
        description="Track repairs, servicing, and maintenance spending."
        actions={
          <LinkButton href="/maintenance/new">
            <Plus className="size-4" />
            Report damage
          </LinkButton>
        }
      />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard icon={AlertTriangle} label="Pending repairs" value={stats.pendingCount} tone="warning" />
        <StatCard icon={CheckCircle2} label="Completed repairs" value={stats.completedCount} tone="success" />
        <StatCard
          icon={IndianRupee}
          label="Total expenditure"
          value={`₹${stats.totalExpenditure.toLocaleString()}`}
        />
      </div>

      <MaintenanceFilters />
      <MaintenanceTable records={records} />
    </div>
  );
}
