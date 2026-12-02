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
import { getBicycleById, getBicycleHistory } from "@/lib/services/bicycles.service";
import { getStudentById } from "@/lib/services/students.service";
import { formatDate } from "@/lib/utils/date";
import { requireUser } from "@/lib/firebase/session";

export default async function BicycleProfilePage({
  params,
}: {
  params: Promise<{ bicycleId: string }>;
}) {
  const user = await requireUser();
  const { bicycleId } = await params;
  const bicycle = await getBicycleById(user.schoolId, bicycleId);
  if (!bicycle) notFound();

  const history = await getBicycleHistory(user.schoolId, bicycleId);
  const activeLoan = history.transactions.find((t) => t.status === "active");
  const currentBorrower = activeLoan
    ? await getStudentById(user.schoolId, activeLoan.studentId as string)
    : null;

  return (
    <div>
      <PageHeader
        title={`${bicycle.bicycleId} — ${bicycle.brand} ${bicycle.model}`}
        description={bicycle.type}
        actions={
          <LinkButton href={`/bicycles/${bicycle.bicycleId}/edit`} variant="outline">
            <Pencil className="size-4" />
            Edit
          </LinkButton>
        }
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <Field label="Status"><StatusBadge status={bicycle.status} /></Field>
            <Field label="Condition">{bicycle.condition}</Field>
            <Field label="Location">{bicycle.location}</Field>
            <Field label="Acquisition">
              {bicycle.acquisitionType}
              {bicycle.donorName ? ` — ${bicycle.donorName}` : ""}
            </Field>
            <Field label="Registered">{formatDate(bicycle.createdAt)}</Field>
            <Field label="Current borrower">
              {currentBorrower ? `${currentBorrower.name} (${currentBorrower.studentId})` : "None"}
            </Field>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex flex-col items-center gap-3 text-center">
            <p className="text-sm font-medium text-muted-foreground">Bicycle QR</p>
            <QrCodeDisplay value={bicycle.qrIdentifier} size={160} />
            <DownloadQrButton value={bicycle.qrIdentifier} filename={`${bicycle.bicycleId}-qr.png`} />
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div>
          <h2 className="mb-3 text-lg font-semibold">Borrowing history</h2>
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead>Issued</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.transactions.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground">
                      No borrowing history yet.
                    </TableCell>
                  </TableRow>
                )}
                {history.transactions.map((t) => (
                  <TableRow key={t.transactionId as string}>
                    <TableCell className="font-mono text-xs">{t.studentId as string}</TableCell>
                    <TableCell>{formatDate(t.issueDate as string)}</TableCell>
                    <TableCell>
                      <StatusBadge status={t.status as string} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>

        <div>
          <h2 className="mb-3 text-lg font-semibold">Maintenance history</h2>
          <div className="overflow-x-auto rounded-xl border border-border bg-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Category</TableHead>
                  <TableHead>Reported</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.maintenance.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground">
                      No maintenance history yet.
                    </TableCell>
                  </TableRow>
                )}
                {history.maintenance.map((m) => (
                  <TableRow key={m.maintenanceId as string}>
                    <TableCell>{m.category as string}</TableCell>
                    <TableCell>{formatDate(m.reportedDate as string)}</TableCell>
                    <TableCell>
                      <StatusBadge status={m.status as string} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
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
