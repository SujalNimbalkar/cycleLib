"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { differenceInCalendarDays, parseISO } from "date-fns";
import { ArrowDownLeft, Camera, IndianRupee, Square } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { QrScanner } from "@/components/scanner/qr-scanner";
import { ManualEntryFallback } from "@/components/scanner/manual-entry-fallback";
import { ScanResultCard } from "@/components/scanner/scan-result-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { lookupActiveLoanByBicycleQrAction } from "@/app/(dashboard)/actions/scan.actions";
import { returnBicycleAction } from "@/app/(dashboard)/actions/transactions.actions";
import { RENTAL_FEE_PER_DAY } from "@/lib/constants/fees";
import type { Bicycle } from "@/lib/types/bicycle.types";
import type { Student } from "@/lib/types/student.types";
import type { Transaction } from "@/lib/types/transaction.types";

export default function ReturnPage() {
  const [scanning, setScanning] = useState(false);
  const [bicycle, setBicycle] = useState<Bicycle | null>(null);
  const [borrower, setBorrower] = useState<Student | null>(null);
  const [loan, setLoan] = useState<Transaction | null>(null);
  const [returnCondition, setReturnCondition] = useState("");
  const [damaged, setDamaged] = useState(false);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const daysBorrowed = useMemo(() => {
    if (!loan) return 0;
    return Math.max(0, differenceInCalendarDays(new Date(), parseISO(loan.issueDate)));
  }, [loan]);
  const rentalFeePreview = daysBorrowed * RENTAL_FEE_PER_DAY;

  async function handleScan(value: string) {
    setScanning(false);
    const result = await lookupActiveLoanByBicycleQrAction(value);
    if (!result.ok) return toast.error(result.error);
    setBicycle(result.bicycle);
    setBorrower(result.student);
    setLoan(result.transaction);
    setReturnCondition(result.bicycle.condition);
  }

  function reset() {
    setBicycle(null);
    setBorrower(null);
    setLoan(null);
    setReturnCondition("");
    setDamaged(false);
    setNotes("");
  }

  async function handleConfirm() {
    if (!bicycle) return;
    setSubmitting(true);
    const result = await returnBicycleAction({
      bicycleId: bicycle.bicycleId,
      returnCondition,
      damaged,
      notes,
    });
    setSubmitting(false);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    const feeNote = ` Rental fee: ₹${result.rentalFee}.`;
    toast.success(
      (damaged
        ? `${bicycle.bicycleId} returned and sent to maintenance.`
        : `${bicycle.bicycleId} returned and marked available.`) + feeNote
    );
    reset();
  }

  return (
    <div>
      <PageHeader title="Return Bicycle" description="Scan the bicycle's QR label to record its return." />

      <Card className="max-w-xl">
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

          {bicycle && borrower && (
            <>
              <ScanResultCard
                title={`${bicycle.bicycleId} — ${bicycle.brand} ${bicycle.model}`}
                subtitle={`Borrowed by ${borrower.name} (${borrower.studentId})`}
                status={bicycle.status}
              />
              <Button variant="ghost" size="sm" onClick={reset}>
                Scan a different bicycle
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      {bicycle && borrower && (
        <Card className="mt-4 max-w-xl">
          <CardHeader>
            <CardTitle className="text-base">2. Confirm return</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2 rounded-lg border border-secondary/30 bg-secondary/10 p-3 text-sm text-secondary">
              <IndianRupee className="size-4 shrink-0" />
              <span>
                Borrowed for {daysBorrowed} day{daysBorrowed === 1 ? "" : "s"} — rental fee:{" "}
                <strong>₹{rentalFeePreview}</strong> (₹{RENTAL_FEE_PER_DAY}/day)
              </span>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Condition at return</label>
              <Input value={returnCondition} onChange={(e) => setReturnCondition(e.target.value)} />
            </div>

            <div className="flex items-center justify-between rounded-lg border border-border p-3">
              <div>
                <p className="text-sm font-medium">Bicycle needs repair</p>
                <p className="text-sm text-muted-foreground">
                  Sends it to Maintenance instead of Available, and opens a repair record.
                </p>
              </div>
              <Switch checked={damaged} onCheckedChange={setDamaged} />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                {damaged ? "Describe the damage" : "Notes (optional)"}
              </label>
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>

            <Button disabled={submitting || !returnCondition.trim()} onClick={handleConfirm}>
              <ArrowDownLeft className="size-4" />
              Confirm return
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
