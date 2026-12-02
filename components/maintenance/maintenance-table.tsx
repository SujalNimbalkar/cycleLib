import Link from "next/link";
import { Wrench } from "lucide-react";
import { EmptyState } from "@/components/common/empty-state";
import { StatusBadge } from "@/components/common/status-badge";
import { LinkButton } from "@/components/common/link-button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/utils/date";
import type { MaintenanceRecord } from "@/lib/types/maintenance.types";

export function MaintenanceTable({ records }: { records: MaintenanceRecord[] }) {
  if (records.length === 0) {
    return (
      <EmptyState
        icon={Wrench}
        title="No maintenance records found"
        description="Report a damaged bicycle to get started."
      />
    );
  }

  return (
    <>
      {/* Mobile: stacked cards */}
      <div className="space-y-3 md:hidden">
        {records.map((record) => (
          <div key={record.maintenanceId} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Link href={`/maintenance/${record.maintenanceId}`} className="font-medium text-secondary">
                  {record.bicycleId}
                </Link>
                <p className="text-sm text-muted-foreground">{record.category}</p>
              </div>
              <StatusBadge status={record.status} />
            </div>
            <div className="mt-2 flex items-center justify-between text-sm text-muted-foreground">
              <span>{formatDate(record.reportedDate)}</span>
              <span>{record.repairCost != null ? `₹${record.repairCost}` : "—"}</span>
            </div>
            {record.status !== "Completed" && (
              <LinkButton href={`/maintenance/${record.maintenanceId}`} size="sm" className="mt-3 w-full">
                <Wrench className="size-4" />
                Repair
              </LinkButton>
            )}
          </div>
        ))}
      </div>

      {/* Desktop: table */}
      <div className="hidden overflow-x-auto rounded-xl border border-border bg-card md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Bicycle</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Reported</TableHead>
              <TableHead>Cost</TableHead>
              <TableHead>Status</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {records.map((record) => (
              <TableRow key={record.maintenanceId}>
                <TableCell className="font-mono text-xs">
                  <Link href={`/maintenance/${record.maintenanceId}`} className="text-secondary hover:underline">
                    {record.bicycleId}
                  </Link>
                </TableCell>
                <TableCell>{record.category}</TableCell>
                <TableCell>{formatDate(record.reportedDate)}</TableCell>
                <TableCell>{record.repairCost != null ? `₹${record.repairCost}` : "—"}</TableCell>
                <TableCell>
                  <StatusBadge status={record.status} />
                </TableCell>
                <TableCell className="text-right">
                  {record.status !== "Completed" && (
                    <LinkButton href={`/maintenance/${record.maintenanceId}`} size="sm">
                      <Wrench className="size-4" />
                      Repair
                    </LinkButton>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
