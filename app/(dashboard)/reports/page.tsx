import { Users, Bike, History, TrendingUp, IndianRupee, HeartHandshake } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { DateRangePicker } from "@/components/reports/date-range-picker";
import { MonthlyTrendChart } from "@/components/reports/monthly-trend-chart";
import { MostBorrowedChart } from "@/components/reports/most-borrowed-chart";
import { VillageParticipationChart } from "@/components/reports/village-participation-chart";
import { ExportCsvButton } from "@/components/reports/export-csv-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getReportsData } from "@/lib/services/reports.service";
import { requireUser } from "@/lib/firebase/session";

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const from = typeof params.from === "string" && params.from ? params.from : undefined;
  const to = typeof params.to === "string" && params.to ? params.to : undefined;

  const report = await getReportsData(user.schoolId, { from, to });

  return (
    <div>
      <PageHeader title="Reports" description="Programme impact and analytics, computed from live data." />
      <DateRangePicker />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Registered students" value={report.totalStudents} />
        <StatCard icon={Bike} label="Registered bicycles" value={report.totalBicycles} />
        <StatCard icon={History} label="Transactions in range" value={report.totalTransactions} />
        <StatCard icon={HeartHandshake} label="Students benefiting" value={report.studentsBenefiting} />
        <StatCard icon={TrendingUp} label="Bicycle utilization" value={`${report.utilizationRate}%`} />
        <StatCard
          icon={IndianRupee}
          label="Maintenance spend"
          value={`₹${report.maintenanceExpenditure.toLocaleString()}`}
        />
        <StatCard
          icon={IndianRupee}
          label="Rental fees (at ₹5/day)"
          value={`₹${report.rentalFeesCollected.toLocaleString()}`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Monthly borrowing trend</CardTitle>
          </CardHeader>
          <CardContent>
            <MonthlyTrendChart data={report.monthlyTrends} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="text-base">Most frequently borrowed bicycles</CardTitle>
            <ExportCsvButton
              rows={report.mostBorrowedBicycles}
              filename="most-borrowed-bicycles.csv"
              columns={[
                { key: "bicycleId", header: "Bicycle ID" },
                { key: "brand", header: "Brand" },
                { key: "count", header: "Times borrowed" },
              ]}
              label="Export"
            />
          </CardHeader>
          <CardContent>
            <MostBorrowedChart data={report.mostBorrowedBicycles} />
          </CardContent>
        </Card>
      </div>

      <Card className="mt-4">
        <CardHeader className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="text-base">Village-wise participation</CardTitle>
          <ExportCsvButton
            rows={report.villageWiseParticipation}
            filename="village-participation.csv"
            columns={[
              { key: "village", header: "Village" },
              { key: "totalStudents", header: "Registered students" },
              { key: "participatingStudents", header: "Borrowed at least once" },
            ]}
            label="Export"
          />
        </CardHeader>
        <CardContent>
          <VillageParticipationChart data={report.villageWiseParticipation} />
        </CardContent>
      </Card>
    </div>
  );
}
