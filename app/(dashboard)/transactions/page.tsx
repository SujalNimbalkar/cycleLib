import { PageHeader } from "@/components/common/page-header";
import { TransactionFilters } from "@/components/transactions/transaction-filters";
import { TransactionTable } from "@/components/transactions/transaction-table";
import { ExportCsvButton } from "@/components/reports/export-csv-button";
import { listTransactions } from "@/lib/services/transactions.service";
import { transactionFilterSchema } from "@/lib/validations/transaction.schema";
import { requireUser } from "@/lib/firebase/session";

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const filters = transactionFilterSchema.parse({
    search: typeof params.search === "string" ? params.search : undefined,
    status: typeof params.status === "string" ? params.status : undefined,
    from: typeof params.from === "string" ? params.from : undefined,
    to: typeof params.to === "string" ? params.to : undefined,
  });

  const transactions = await listTransactions(user.schoolId, filters);

  return (
    <div>
      <PageHeader
        title="Transactions"
        description={`${transactions.length} transaction${transactions.length === 1 ? "" : "s"}.`}
        actions={
          <ExportCsvButton
            rows={transactions}
            filename="transactions.csv"
            columns={[
              { key: "transactionId", header: "Transaction ID" },
              { key: "studentId", header: "Student ID" },
              { key: "studentName", header: "Student name" },
              { key: "bicycleId", header: "Bicycle ID" },
              { key: "issueDate", header: "Issue date" },
              { key: "expectedReturnDate", header: "Expected return date" },
              { key: "actualReturnDate", header: "Actual return date" },
              { key: "rentalFee", header: "Rental fee (₹)" },
              { key: "status", header: "Status" },
            ]}
          />
        }
      />
      <TransactionFilters />
      <TransactionTable transactions={transactions} />
    </div>
  );
}
