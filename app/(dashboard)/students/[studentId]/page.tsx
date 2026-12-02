import { notFound } from "next/navigation";
import { Pencil } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { LinkButton } from "@/components/common/link-button";
import { StatusBadge } from "@/components/common/status-badge";
import { QrCodeDisplay } from "@/components/qr/qr-code-display";
import { DownloadQrButton } from "@/components/qr/download-qr-button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getStudentBorrowingHistory, getStudentById } from "@/lib/services/students.service";
import { getBicycleById } from "@/lib/services/bicycles.service";
import { formatDate } from "@/lib/utils/date";
import { requireUser } from "@/lib/firebase/session";

export default async function StudentProfilePage({
  params,
}: {
  params: Promise<{ studentId: string }>;
}) {
  const user = await requireUser();
  const { studentId } = await params;
  const student = await getStudentById(user.schoolId, studentId);
  if (!student) notFound();

  const history = await getStudentBorrowingHistory(user.schoolId, studentId);
  const activeLoan = history.find((h) => h.status === "active");
  const activeBicycle = activeLoan
    ? await getBicycleById(user.schoolId, activeLoan.bicycleId as string)
    : null;

  return (
    <div>
      <PageHeader
        title={student.name}
        description={`${student.studentId} · ${student.school}`}
        actions={
          <LinkButton href={`/students/${student.studentId}/edit`} variant="outline">
            <Pencil className="size-4" />
            Edit
          </LinkButton>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field label="Status"><StatusBadge status={student.status} /></Field>
            <Field label="Class">{student.class}</Field>
            <Field label="Village">{student.village}</Field>
            <Field label="School">{student.school}</Field>
            <Field label="Guardian">{student.guardianName}</Field>
            <Field label="Guardian contact">{student.guardianContact || "—"}</Field>
            <Field label="Collection point">{student.address}</Field>
            <Field label="Registered">{formatDate(student.registrationDate)}</Field>
            <Field label="Currently borrowing">
              {activeBicycle ? `${activeBicycle.bicycleId} (${activeBicycle.brand})` : "No active loan"}
            </Field>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex flex-col items-center gap-3 text-center">
            <p className="text-sm font-medium text-muted-foreground">Membership QR</p>
            <QrCodeDisplay value={student.qrIdentifier} size={160} />
            <DownloadQrButton value={student.qrIdentifier} filename={`${student.studentId}-qr.png`} />
          </CardContent>
        </Card>
      </div>

      <div className="mt-6">
        <h2 className="mb-3 text-lg font-semibold">Borrowing history</h2>
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Bicycle</TableHead>
                <TableHead>Issued</TableHead>
                <TableHead>Expected return</TableHead>
                <TableHead>Returned</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {history.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center text-muted-foreground">
                    No borrowing history yet.
                  </TableCell>
                </TableRow>
              )}
              {history.map((h) => (
                <TableRow key={h.transactionId as string}>
                  <TableCell className="font-mono text-xs">{h.bicycleId as string}</TableCell>
                  <TableCell>{formatDate(h.issueDate as string)}</TableCell>
                  <TableCell>{formatDate(h.expectedReturnDate as string)}</TableCell>
                  <TableCell>{h.actualReturnDate ? formatDate(h.actualReturnDate as string) : "—"}</TableCell>
                  <TableCell>
                    <StatusBadge status={h.status as string} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="mt-0.5 text-sm font-medium text-foreground">{children}</div>
    </div>
  );
}
