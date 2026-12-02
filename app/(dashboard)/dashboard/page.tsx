import { Users, Bike, History, IndianRupee } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { AvailabilityOverview } from "@/components/dashboard/availability-overview";
import { RecentActivity } from "@/components/dashboard/recent-activity";
import { RecentReturns } from "@/components/dashboard/recent-returns";
import { MaintenanceAlerts } from "@/components/dashboard/maintenance-alerts";
import { MonthlyChart } from "@/components/dashboard/monthly-chart";
import { MostUsedBicycles } from "@/components/dashboard/most-used-bicycles";
import {
  getDashboardStats,
  getMaintenanceAlerts,
  getMonthlyBorrowingStats,
  getMostUsedBicycles,
  getRecentActivity,
  getRecentReturns,
} from "@/lib/services/reports.service";
import { requireUser } from "@/lib/firebase/session";

export default async function DashboardPage() {
  const user = await requireUser();
  const [stats, recentActivity, recentReturns, maintenanceAlerts, monthlyStats, mostUsed] = await Promise.all([
    getDashboardStats(user.schoolId),
    getRecentActivity(user.schoolId),
    getRecentReturns(user.schoolId),
    getMaintenanceAlerts(user.schoolId),
    getMonthlyBorrowingStats(user.schoolId),
    getMostUsedBicycles(user.schoolId),
  ]);

  return (
    <div>
      <PageHeader title="Dashboard" description="Live overview of the Cycle Bank programme." />

      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Registered students" value={stats.totalStudents} />
        <StatCard icon={Bike} label="Registered bicycles" value={stats.totalBicycles} />
        <StatCard icon={History} label="Total transactions" value={stats.totalTransactions} />
        <StatCard
          icon={IndianRupee}
          label="Maintenance spend"
          value={`₹${stats.totalMaintenanceExpenditure.toLocaleString()}`}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <AvailabilityOverview stats={stats} />
        <RecentActivity items={recentActivity} />
        <RecentReturns items={recentReturns} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <MonthlyChart data={monthlyStats} />
        </div>
        <MaintenanceAlerts
          items={maintenanceAlerts.map((m) => ({
            maintenanceId: String(m.maintenanceId),
            bicycleId: String(m.bicycleId),
            category: String(m.category),
            status: String(m.status),
          }))}
        />
      </div>

      <div className="mt-4">
        <MostUsedBicycles data={mostUsed} />
      </div>
    </div>
  );
}
