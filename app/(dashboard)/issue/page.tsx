"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ArrowUpRight, Camera, Square } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { QrScanner } from "@/components/scanner/qr-scanner";
import { ManualEntryFallback } from "@/components/scanner/manual-entry-fallback";
import { ScanResultCard } from "@/components/scanner/scan-result-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  lookupBicycleByQrAction,
  lookupStudentByQrAction,
} from "@/app/(dashboard)/actions/scan.actions";
import { issueBicycleAction } from "@/app/(dashboard)/actions/transactions.actions";
import { addDaysIso } from "@/lib/utils/date";
import type { Student } from "@/lib/types/student.types";
import type { Bicycle } from "@/lib/types/bicycle.types";

function dateInputDefault(daysFromNow: number) {
  return addDaysIso(daysFromNow).slice(0, 10);
}

export default function IssuePage() {
  const [scanningStudent, setScanningStudent] = useState(false);
  const [scanningBicycle, setScanningBicycle] = useState(false);
  const [student, setStudent] = useState<Student | null>(null);
  const [bicycle, setBicycle] = useState<Bicycle | null>(null);
  const [expectedReturnDate, setExpectedReturnDate] = useState(dateInputDefault(7));
  const [issueCondition, setIssueCondition] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const studentError =
    student && student.status !== "Active"
      ? "This student is inactive and cannot borrow a bicycle."
      : student?.activeTransactionId
        ? "This student already has a bicycle on loan."
        : null;

  const bicycleError =
    bicycle && bicycle.status !== "Available"
      ? `This bicycle is currently ${bicycle.status.toLowerCase()} and cannot be issued.`
      : null;

  const canConfirm = !!student && !!bicycle && !studentError && !bicycleError && !!issueCondition.trim();

  async function handleStudentScan(value: string) {
    setScanningStudent(false);
    const result = await lookupStudentByQrAction(value);
    if (!result.ok) return toast.error(result.error);
    setStudent(result.student);
  }

  async function handleBicycleScan(value: string) {
    setScanningBicycle(false);
    const result = await lookupBicycleByQrAction(value);
    if (!result.ok) return toast.error(result.error);
    setBicycle(result.bicycle);
    setIssueCondition((prev) => prev || result.bicycle.condition);
  }

  function reset() {
    setStudent(null);
    setBicycle(null);
    setIssueCondition("");
    setNotes("");
    setExpectedReturnDate(dateInputDefault(7));
  }

  async function handleConfirm() {
    if (!student || !bicycle) return;
    setSubmitting(true);
    const result = await issueBicycleAction({
      studentId: student.studentId,
      bicycleId: bicycle.bicycleId,
      expectedReturnDate,
      issueCondition,
      notes,
    });
    setSubmitting(false);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(`${bicycle.bicycleId} issued to ${student.name}.`);
    reset();
  }

  return (
    <div>
      <PageHeader
        title="Issue Bicycle"
        description="Scan the student's membership card, then the bicycle's QR label."
      />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">1. Student</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {!student && (
              <>
                {!scanningStudent ? (
                  <Button onClick={() => setScanningStudent(true)}>
                    <Camera className="size-4" />
                    Scan student card
                  </Button>
                ) : (
                  <div className="space-y-3">
                    <QrScanner
                      active={scanningStudent}
                      onScan={handleStudentScan}
                      onError={(m) => {
                        toast.error(m);
                        setScanningStudent(false);
                      }}
                    />
                    <Button variant="outline" onClick={() => setScanningStudent(false)}>
                      <Square className="size-4" />
                      Stop scanning
                    </Button>
                  </div>
                )}
                <ManualEntryFallback
                  label="Student ID"
                  placeholder="e.g. STU-0001"
                  onSubmit={handleStudentScan}
                />
              </>
            )}

            {student && (
              <>
                <ScanResultCard
                  title={student.name}
                  subtitle={`${student.studentId} · Class ${student.class}`}
                  status={student.status}
                />
                {studentError && <p className="text-sm font-medium text-destructive">{studentError}</p>}
                <Button variant="ghost" size="sm" onClick={() => setStudent(null)}>
                  Scan a different student
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">2. Bicycle</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {!bicycle && (
              <>
                {!scanningBicycle ? (
                  <Button onClick={() => setScanningBicycle(true)}>
                    <Camera className="size-4" />
                    Scan bicycle label
                  </Button>
                ) : (
                  <div className="space-y-3">
                    <QrScanner
                      active={scanningBicycle}
                      onScan={handleBicycleScan}
                      onError={(m) => {
                        toast.error(m);
                        setScanningBicycle(false);
                      }}
                    />
                    <Button variant="outline" onClick={() => setScanningBicycle(false)}>
                      <Square className="size-4" />
                      Stop scanning
                    </Button>
                  </div>
                )}
                <ManualEntryFallback
                  label="Bicycle ID"
                  placeholder="e.g. CB-001"
                  onSubmit={handleBicycleScan}
                />
              </>
            )}

            {bicycle && (
              <>
                <ScanResultCard
                  title={`${bicycle.bicycleId} — ${bicycle.brand} ${bicycle.model}`}
                  subtitle={bicycle.location}
                  status={bicycle.status}
                />
                {bicycleError && <p className="text-sm font-medium text-destructive">{bicycleError}</p>}
                <Button variant="ghost" size="sm" onClick={() => setBicycle(null)}>
                  Scan a different bicycle
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {student && bicycle && (
        <Card className="mt-4 max-w-xl">
          <CardHeader>
            <CardTitle className="text-base">3. Confirm issue</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Expected return date</label>
              <Input
                type="date"
                value={expectedReturnDate}
                onChange={(e) => setExpectedReturnDate(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Condition at issue</label>
              <Input value={issueCondition} onChange={(e) => setIssueCondition(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Notes (optional)</label>
              <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
            <Button disabled={!canConfirm || submitting} onClick={handleConfirm}>
              <ArrowUpRight className="size-4" />
              Confirm issue
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
