"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Camera, Square } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { QrScanner } from "@/components/scanner/qr-scanner";
import { ManualEntryFallback } from "@/components/scanner/manual-entry-fallback";
import { ScanResultCard } from "@/components/scanner/scan-result-card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { lookupBicycleByQrAction, lookupStudentByQrAction } from "@/app/(dashboard)/actions/scan.actions";
import type { Student } from "@/lib/types/student.types";
import type { Bicycle } from "@/lib/types/bicycle.types";

export default function ScannerPage() {
  const [mode, setMode] = useState<"student" | "bicycle">("student");
  const [scanning, setScanning] = useState(false);
  const [student, setStudent] = useState<Student | null>(null);
  const [bicycle, setBicycle] = useState<Bicycle | null>(null);

  async function handleScan(value: string) {
    setScanning(false);
    if (mode === "student") {
      const result = await lookupStudentByQrAction(value);
      if (!result.ok) return toast.error(result.error);
      setStudent(result.student);
      setBicycle(null);
    } else {
      const result = await lookupBicycleByQrAction(value);
      if (!result.ok) return toast.error(result.error);
      setBicycle(result.bicycle);
      setStudent(null);
    }
  }

  return (
    <div>
      <PageHeader
        title="QR Scanner"
        description="Scan a student membership card or a bicycle label to look it up."
      />

      <Tabs
        value={mode}
        onValueChange={(v) => {
          setMode(v as "student" | "bicycle");
          setStudent(null);
          setBicycle(null);
        }}
        className="max-w-md"
      >
        <TabsList>
          <TabsTrigger value="student">Student</TabsTrigger>
          <TabsTrigger value="bicycle">Bicycle</TabsTrigger>
        </TabsList>

        <TabsContent value={mode} className="mt-4 space-y-4">
          {!scanning && (
            <Button onClick={() => setScanning(true)}>
              <Camera className="size-4" />
              Start scanning
            </Button>
          )}

          {scanning && (
            <div className="space-y-3">
              <QrScanner
                active={scanning}
                onScan={handleScan}
                onError={(message) => {
                  toast.error(message);
                  setScanning(false);
                }}
              />
              <Button variant="outline" onClick={() => setScanning(false)}>
                <Square className="size-4" />
                Stop scanning
              </Button>
            </div>
          )}

          <ManualEntryFallback
            label={mode === "student" ? "Student ID" : "Bicycle ID"}
            placeholder={mode === "student" ? "e.g. STU-0001" : "e.g. CB-001"}
            onSubmit={handleScan}
          />

          {student && (
            <ScanResultCard
              title={student.name}
              subtitle={`${student.studentId} · Class ${student.class}`}
              status={student.status}
              fields={[
                { label: "School", value: student.school },
                { label: "Village", value: student.village },
              ]}
            />
          )}

          {bicycle && (
            <ScanResultCard
              title={`${bicycle.bicycleId} — ${bicycle.brand} ${bicycle.model}`}
              subtitle={bicycle.location}
              status={bicycle.status}
              fields={[
                { label: "Condition", value: bicycle.condition },
                { label: "Type", value: bicycle.type },
              ]}
            />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
