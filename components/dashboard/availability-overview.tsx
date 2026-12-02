import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const ROWS: { key: "availableBicycles" | "borrowedBicycles" | "maintenanceBicycles"; label: string; dot: string }[] = [
  { key: "availableBicycles", label: "Available", dot: "bg-success" },
  { key: "borrowedBicycles", label: "Borrowed", dot: "bg-secondary" },
  { key: "maintenanceBicycles", label: "Maintenance", dot: "bg-warning" },
];

export function AvailabilityOverview({
  stats,
}: {
  stats: { totalBicycles: number; availableBicycles: number; borrowedBicycles: number; maintenanceBicycles: number };
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Bicycle availability</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex h-2.5 overflow-hidden rounded-full bg-muted">
          {ROWS.map((row) => {
            const value = stats[row.key];
            const pct = stats.totalBicycles ? (value / stats.totalBicycles) * 100 : 0;
            return <div key={row.key} className={cn(row.dot)} style={{ width: `${pct}%` }} />;
          })}
        </div>
        <div className="space-y-2">
          {ROWS.map((row) => (
            <div key={row.key} className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-muted-foreground">
                <span className={cn("size-2 rounded-full", row.dot)} />
                {row.label}
              </span>
              <span className="font-medium text-foreground">{stats[row.key]}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
