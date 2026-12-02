import "server-only";
import { adminDb } from "@/lib/firebase/admin";

export interface DateRange {
  from?: string;
  to?: string;
}

function toIso(value: unknown): string | null {
  if (!value) return null;
  if (typeof value === "string") return value;
  const maybeDate = value as { toDate?: () => Date };
  return maybeDate.toDate ? maybeDate.toDate().toISOString() : null;
}

function inRange(dateIso: string | null, range: DateRange): boolean {
  if (!dateIso) return false;
  if (range.from && dateIso < range.from) return false;
  if (range.to && dateIso > range.to) return false;
  return true;
}

async function loadAll(schoolId: string) {
  const schoolDoc = adminDb.collection("schools").doc(schoolId);
  const [studentsSnap, bicyclesSnap, transactionsSnap, maintenanceSnap] = await Promise.all([
    schoolDoc.collection("students").get(),
    schoolDoc.collection("bicycles").get(),
    schoolDoc.collection("transactions").get(),
    schoolDoc.collection("maintenance").get(),
  ]);

  // These collections are read-only aggregation inputs with a loosely-shaped
  // Firestore payload (fields vary by collection) — typed as `any` here
  // rather than threading a precise type through every field access below.
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const students = studentsSnap.docs.map(
    (d) => ({ studentId: d.id, ...d.data() }) as Record<string, any>
  );
  const bicycles = bicyclesSnap.docs.map(
    (d) => ({ bicycleId: d.id, ...d.data() }) as Record<string, any>
  );
  const transactions = transactionsSnap.docs.map(
    (d) =>
      ({
        transactionId: d.id,
        ...d.data(),
        issueDate: toIso(d.data().issueDate),
        actualReturnDate: toIso(d.data().actualReturnDate),
      }) as Record<string, any>
  );
  const maintenance = maintenanceSnap.docs.map(
    (d) =>
      ({
        maintenanceId: d.id,
        ...d.data(),
        reportedDate: toIso(d.data().reportedDate),
        repairDate: toIso(d.data().repairDate),
      }) as Record<string, any>
  );
  /* eslint-enable @typescript-eslint/no-explicit-any */

  return { students, bicycles, transactions, maintenance };
}

/** Live counts for the main dashboard's stat cards. */
export async function getDashboardStats(schoolId: string) {
  const { students, bicycles, transactions, maintenance } = await loadAll(schoolId);

  const completedMaintenance = maintenance.filter((m) => m.status === "Completed");

  return {
    totalStudents: students.length,
    totalBicycles: bicycles.length,
    availableBicycles: bicycles.filter((b) => b.status === "Available").length,
    borrowedBicycles: bicycles.filter((b) => b.status === "Borrowed").length,
    maintenanceBicycles: bicycles.filter((b) => b.status === "Maintenance").length,
    totalTransactions: transactions.length,
    totalMaintenanceExpenditure: completedMaintenance.reduce(
      (sum, m) => sum + ((m.repairCost as number) ?? 0),
      0
    ),
  };
}

export async function getRecentActivity(schoolId: string, limit = 8) {
  const { transactions, students, bicycles } = await loadAll(schoolId);
  const studentMap = new Map(students.map((s) => [s.studentId, s]));
  const bicycleMap = new Map(bicycles.map((b) => [b.bicycleId, b]));

  return transactions
    .filter((t) => t.issueDate)
    .sort((a, b) => (b.issueDate as string).localeCompare(a.issueDate as string))
    .slice(0, limit)
    .map((t) => ({
      transactionId: t.transactionId,
      studentName: studentMap.get(t.studentId as string)?.name ?? "Unknown",
      bicycleId: t.bicycleId,
      bicycleBrand: bicycleMap.get(t.bicycleId as string)?.brand ?? "",
      issueDate: t.issueDate as string,
      status: t.status,
    }));
}

export async function getRecentReturns(schoolId: string, limit = 8) {
  const { transactions, students, bicycles } = await loadAll(schoolId);
  const studentMap = new Map(students.map((s) => [s.studentId, s]));
  const bicycleMap = new Map(bicycles.map((b) => [b.bicycleId, b]));

  return transactions
    .filter((t) => t.status === "completed" && t.actualReturnDate)
    .sort((a, b) => (b.actualReturnDate as string).localeCompare(a.actualReturnDate as string))
    .slice(0, limit)
    .map((t) => ({
      transactionId: t.transactionId,
      studentName: studentMap.get(t.studentId as string)?.name ?? "Unknown",
      bicycleId: t.bicycleId,
      bicycleBrand: bicycleMap.get(t.bicycleId as string)?.brand ?? "",
      actualReturnDate: t.actualReturnDate as string,
      returnCondition: t.returnCondition,
    }));
}

export async function getMaintenanceAlerts(schoolId: string, limit = 8) {
  const { maintenance } = await loadAll(schoolId);
  return maintenance
    .filter((m) => m.status !== "Completed")
    .sort((a, b) => (b.reportedDate as string).localeCompare((a.reportedDate as string) ?? ""))
    .slice(0, limit);
}

export async function getMostUsedBicycles(schoolId: string, limit = 5) {
  const { transactions, bicycles } = await loadAll(schoolId);
  const bicycleMap = new Map(bicycles.map((b) => [b.bicycleId, b]));

  const counts = new Map<string, number>();
  for (const t of transactions) {
    counts.set(t.bicycleId as string, (counts.get(t.bicycleId as string) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([bicycleId, count]) => ({
      bicycleId,
      count,
      brand: bicycleMap.get(bicycleId)?.brand ?? "",
    }));
}

export async function getMonthlyBorrowingStats(schoolId: string, months = 6) {
  const { transactions } = await loadAll(schoolId);
  const counts = new Map<string, number>();

  for (const t of transactions) {
    if (!t.issueDate) continue;
    const key = (t.issueDate as string).slice(0, 7); // YYYY-MM
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-months)
    .map(([month, count]) => ({ month, count }));
}

/**
 * Full reports-page payload, computed on read from the (optionally
 * date-filtered) collections. Appropriate at this programme's scale —
 * hundreds of students, low thousands of transactions/year. If usage grows to
 * many schools / tens of thousands of transactions a year, switch to
 * rollup-counter docs written at issue/return time instead of scanning here.
 */
export async function getReportsData(schoolId: string, range: DateRange = {}) {
  const { students, bicycles, transactions: allTransactions, maintenance: allMaintenance } =
    await loadAll(schoolId);

  const transactions = allTransactions.filter((t) => inRange(t.issueDate, range));
  const maintenance = allMaintenance.filter((m) => inRange(m.reportedDate, range));

  const bicycleCounts = new Map<string, number>();
  for (const t of transactions) {
    bicycleCounts.set(t.bicycleId as string, (bicycleCounts.get(t.bicycleId as string) ?? 0) + 1);
  }
  const bicycleMap = new Map(bicycles.map((b) => [b.bicycleId, b]));
  const mostBorrowedBicycles = Array.from(bicycleCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([bicycleId, count]) => ({
      bicycleId,
      count,
      brand: bicycleMap.get(bicycleId)?.brand ?? "",
    }));

  const studentsBenefiting = new Set(transactions.map((t) => t.studentId)).size;
  const bicyclesUsed = new Set(transactions.map((t) => t.bicycleId)).size;
  const utilizationRate = bicycles.length
    ? Math.round((bicyclesUsed / bicycles.length) * 1000) / 10
    : 0;

  const completedMaintenance = maintenance.filter((m) => m.status === "Completed");
  const maintenanceExpenditure = completedMaintenance.reduce(
    (sum, m) => sum + ((m.repairCost as number) ?? 0),
    0
  );

  const rentalFeesCollected = transactions.reduce((sum, t) => sum + ((t.rentalFee as number) ?? 0), 0);

  const repairFrequencyMap = new Map<string, number>();
  for (const m of maintenance) {
    repairFrequencyMap.set(m.bicycleId as string, (repairFrequencyMap.get(m.bicycleId as string) ?? 0) + 1);
  }
  const repairFrequency = Array.from(repairFrequencyMap.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([bicycleId, count]) => ({ bicycleId, count }));

  const monthlyMap = new Map<string, number>();
  for (const t of transactions) {
    if (!t.issueDate) continue;
    const key = (t.issueDate as string).slice(0, 7);
    monthlyMap.set(key, (monthlyMap.get(key) ?? 0) + 1);
  }
  const monthlyTrends = Array.from(monthlyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, count]) => ({ month, count }));

  const studentVillage = new Map(students.map((s) => [s.studentId, s.village as string]));
  const villageTotals = new Map<string, number>();
  for (const s of students) {
    villageTotals.set(s.village as string, (villageTotals.get(s.village as string) ?? 0) + 1);
  }
  const villageParticipants = new Map<string, Set<string>>();
  for (const t of transactions) {
    const village = studentVillage.get(t.studentId as string);
    if (!village) continue;
    if (!villageParticipants.has(village)) villageParticipants.set(village, new Set());
    villageParticipants.get(village)!.add(t.studentId as string);
  }
  const villageWiseParticipation = Array.from(villageTotals.entries())
    .map(([village, totalStudents]) => ({
      village,
      totalStudents,
      participatingStudents: villageParticipants.get(village)?.size ?? 0,
    }))
    .sort((a, b) => a.village.localeCompare(b.village));

  return {
    totalStudents: students.length,
    totalBicycles: bicycles.length,
    totalTransactions: transactions.length,
    studentsBenefiting,
    utilizationRate,
    maintenanceExpenditure,
    rentalFeesCollected,
    mostBorrowedBicycles,
    repairFrequency,
    monthlyTrends,
    villageWiseParticipation,
  };
}
