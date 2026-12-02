"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bike } from "lucide-react";
import { toast } from "sonner";
import { setBicycleStatusAction } from "@/app/(dashboard)/actions/bicycles.actions";
import { StatusBadge } from "@/components/common/status-badge";
import { EmptyState } from "@/components/common/empty-state";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Bicycle, BicycleStatus } from "@/lib/types/bicycle.types";

const STATUSES: BicycleStatus[] = ["Available", "Borrowed", "Maintenance", "Inactive"];

export function BicycleTable({ bicycles }: { bicycles: Bicycle[] }) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);

  if (bicycles.length === 0) {
    return (
      <EmptyState
        icon={Bike}
        title="No bicycles found"
        description="Try adjusting your filters, or register a new bicycle."
      />
    );
  }

  async function changeStatus(bicycle: Bicycle, status: BicycleStatus) {
    if (status === bicycle.status) return;
    setPendingId(bicycle.bicycleId);
    const result = await setBicycleStatusAction(bicycle.bicycleId, status);
    setPendingId(null);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(`${bicycle.bicycleId} is now ${status}.`);
    router.refresh();
  }

  return (
    <>
      {/* Mobile: stacked cards */}
      <div className="space-y-3 md:hidden">
        {bicycles.map((bicycle) => (
          <div key={bicycle.bicycleId} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Link href={`/bicycles/${bicycle.bicycleId}`} className="font-medium text-foreground">
                  {bicycle.brand} {bicycle.model}
                </Link>
                <p className="font-mono text-xs text-secondary">{bicycle.bicycleId}</p>
              </div>
              <StatusBadge status={bicycle.status} />
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              {bicycle.condition} · {bicycle.location}
            </p>
            <div className="mt-3">
              <Select
                value={bicycle.status}
                disabled={pendingId === bicycle.bicycleId}
                onValueChange={(v) => changeStatus(bicycle, v as BicycleStatus)}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUSES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop: table */}
      <div className="hidden overflow-x-auto rounded-xl border border-border bg-card md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>ID</TableHead>
              <TableHead>Brand / model</TableHead>
              <TableHead>Condition</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Change status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {bicycles.map((bicycle) => (
              <TableRow key={bicycle.bicycleId}>
                <TableCell className="font-mono text-xs">
                  <Link href={`/bicycles/${bicycle.bicycleId}`} className="text-secondary hover:underline">
                    {bicycle.bicycleId}
                  </Link>
                </TableCell>
                <TableCell className="font-medium">
                  <Link href={`/bicycles/${bicycle.bicycleId}`}>
                    {bicycle.brand} {bicycle.model}
                  </Link>
                </TableCell>
                <TableCell>{bicycle.condition}</TableCell>
                <TableCell>{bicycle.location}</TableCell>
                <TableCell>
                  <StatusBadge status={bicycle.status} />
                </TableCell>
                <TableCell>
                  <Select
                    value={bicycle.status}
                    disabled={pendingId === bicycle.bicycleId}
                    onValueChange={(v) => changeStatus(bicycle, v as BicycleStatus)}
                  >
                    <SelectTrigger size="sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
