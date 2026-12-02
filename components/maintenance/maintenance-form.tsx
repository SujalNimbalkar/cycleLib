"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Camera, Square, Wrench } from "lucide-react";
import { QrScanner } from "@/components/scanner/qr-scanner";
import { ManualEntryFallback } from "@/components/scanner/manual-entry-fallback";
import { ScanResultCard } from "@/components/scanner/scan-result-card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { lookupBicycleByQrAction } from "@/app/(dashboard)/actions/scan.actions";
import { reportDamageAction } from "@/app/(dashboard)/actions/maintenance.actions";
import { maintenanceCategories } from "@/lib/validations/maintenance.schema";
import type { Bicycle } from "@/lib/types/bicycle.types";

export function MaintenanceForm() {
  const router = useRouter();
  const [scanning, setScanning] = useState(false);
  const [bicycle, setBicycle] = useState<Bicycle | null>(null);
  const [category, setCategory] = useState<string>(maintenanceCategories[0]);
  const [description, setDescription] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleScan(value: string) {
    setScanning(false);
    const result = await lookupBicycleByQrAction(value);
    if (!result.ok) return toast.error(result.error);
    setBicycle(result.bicycle);
  }

  async function handleSubmit() {
    if (!bicycle) return;
    setSubmitting(true);
    const result = await reportDamageAction({
      bicycleId: bicycle.bicycleId,
      category: category as (typeof maintenanceCategories)[number],
      description,
      notes,
    });
    setSubmitting(false);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(`Reported. ${bicycle.bicycleId} moved to Maintenance.`);
    router.push(`/maintenance/${result.record.maintenanceId}`);
  }

  return (
    <div className="grid gap-4 max-w-xl">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">1. Bicycle</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {!bicycle && (
            <>
              {!scanning ? (
                <Button onClick={() => setScanning(true)}>
                  <Camera className="size-4" />
                  Scan bicycle label
                </Button>
              ) : (
                <div className="space-y-3">
                  <QrScanner
                    active={scanning}
                    onScan={handleScan}
                    onError={(m) => {
                      toast.error(m);
                      setScanning(false);
                    }}
                  />
                  <Button variant="outline" onClick={() => setScanning(false)}>
                    <Square className="size-4" />
                    Stop scanning
                  </Button>
                </div>
              )}
              <ManualEntryFallback label="Bicycle ID" placeholder="e.g. CB-001" onSubmit={handleScan} />
            </>
          )}

          {bicycle && (
            <>
              <ScanResultCard
                title={`${bicycle.bicycleId} — ${bicycle.brand} ${bicycle.model}`}
                subtitle={bicycle.location}
                status={bicycle.status}
              />
              <Button variant="ghost" size="sm" onClick={() => setBicycle(null)}>
                Scan a different bicycle
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      {bicycle && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">2. Problem details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Category</label>
              <Select value={category} onValueChange={(v) => setCategory(v ?? category)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {maintenanceCategories.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Description</label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Notes (optional)</label>
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
            <Button disabled={submitting || !description.trim()} onClick={handleSubmit}>
              <Wrench className="size-4" />
              Report damage
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
