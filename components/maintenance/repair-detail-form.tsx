"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { updateRepairAction } from "@/app/(dashboard)/actions/maintenance.actions";
import type { MaintenanceRecord, MaintenanceStatus } from "@/lib/types/maintenance.types";

const STATUSES: MaintenanceStatus[] = ["Pending", "In Progress", "Completed"];

export function RepairDetailForm({ record }: { record: MaintenanceRecord }) {
  const router = useRouter();
  const [status, setStatus] = useState<MaintenanceStatus>(record.status);
  const [repairDate, setRepairDate] = useState(record.repairDate?.slice(0, 10) ?? "");
  const [repairCost, setRepairCost] = useState(record.repairCost?.toString() ?? "");
  const [serviceProvider, setServiceProvider] = useState(record.serviceProvider ?? "");
  const [notes, setNotes] = useState(record.notes ?? "");
  const [submitting, setSubmitting] = useState(false);

  async function handleSave() {
    setSubmitting(true);
    const result = await updateRepairAction({
      maintenanceId: record.maintenanceId,
      status,
      repairDate: repairDate || undefined,
      repairCost: repairCost ? Number(repairCost) : undefined,
      serviceProvider: serviceProvider || undefined,
      notes: notes || undefined,
    });
    setSubmitting(false);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(
      status === "Completed" ? "Repair marked complete — bicycle is Available again." : "Repair details saved."
    );
    router.push("/maintenance");
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="mb-1 block text-sm font-medium">Status</label>
        <Select value={status} onValueChange={(v) => setStatus(v as MaintenanceStatus)}>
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
        {status === "Completed" && (
          <p className="mt-1 text-xs text-muted-foreground">
            Marking this complete and saving will return the bicycle to Available.
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium">Repair date</label>
          <Input type="date" value={repairDate} onChange={(e) => setRepairDate(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Repair cost (₹)</label>
          <Input
            type="number"
            min={0}
            value={repairCost}
            onChange={(e) => setRepairCost(e.target.value)}
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Service provider / mechanic</label>
        <Input value={serviceProvider} onChange={(e) => setServiceProvider(e.target.value)} />
      </div>

      <div>
        <label className="mb-1 block text-sm font-medium">Notes</label>
        <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>

      <Button onClick={handleSave} disabled={submitting}>
        {submitting ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
        Save repair details
      </Button>
    </div>
  );
}
