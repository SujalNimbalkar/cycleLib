import Link from "next/link";
import { History } from "lucide-react";
import { EmptyState } from "@/components/common/empty-state";
import { StatusBadge } from "@/components/common/status-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate } from "@/lib/utils/date";
import type { TransactionWithDetails } from "@/lib/types/transaction.types";

export function TransactionTable({ transactions }: { transactions: TransactionWithDetails[] }) {
  if (transactions.length === 0) {
    return (
      <EmptyState
        icon={History}
        title="No transactions found"
        description="Try adjusting your filters, or issue a bicycle to get started."
      />
    );
  }

  return (
    <>
      {/* Mobile: stacked cards */}
      <div className="space-y-3 md:hidden">
        {transactions.map((t) => (
          <div key={t.transactionId} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Link href={`/students/${t.studentId}`} className="font-medium text-foreground">
                  {t.studentName}
                </Link>
                <p className="text-xs text-muted-foreground">
                  {t.studentId} · {t.studentClass}
                </p>
              </div>
              <StatusBadge status={t.status} />
            </div>
            <p className="mt-2 text-sm">
              <Link href={`/bicycles/${t.bicycleId}`} className="text-secondary">
                {t.bicycleLabel}
              </Link>
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-3 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">Issued</p>
                <p>{formatDate(t.issueDate)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Expected return</p>
                <p>{formatDate(t.expectedReturnDate)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Returned</p>
                <p>{t.actualReturnDate ? formatDate(t.actualReturnDate) : "—"}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Rental fee</p>
                <p className={t.status === "completed" ? "font-medium text-secondary" : ""}>
                  {t.status === "completed" ? `₹${t.rentalFee}` : "—"}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop: table */}
      <div className="hidden overflow-x-auto rounded-xl border border-border bg-card md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Bicycle</TableHead>
              <TableHead>Issued</TableHead>
              <TableHead>Expected return</TableHead>
              <TableHead>Returned</TableHead>
              <TableHead>Rental fee</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((t) => (
              <TableRow key={t.transactionId}>
                <TableCell>
                  <Link href={`/students/${t.studentId}`} className="font-medium text-secondary hover:underline">
                    {t.studentName}
                  </Link>
                  <p className="text-xs text-muted-foreground">
                    {t.studentId} · {t.studentClass}
                  </p>
                </TableCell>
                <TableCell>
                  <Link href={`/bicycles/${t.bicycleId}`} className="text-secondary hover:underline">
                    {t.bicycleLabel}
                  </Link>
                </TableCell>
                <TableCell>{formatDate(t.issueDate)}</TableCell>
                <TableCell>{formatDate(t.expectedReturnDate)}</TableCell>
                <TableCell>{t.actualReturnDate ? formatDate(t.actualReturnDate) : "—"}</TableCell>
                <TableCell className={t.status === "completed" ? "font-medium text-secondary" : "text-muted-foreground"}>
                  {t.status === "completed" ? `₹${t.rentalFee}` : "—"}
                </TableCell>
                <TableCell>
                  <StatusBadge status={t.status} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
