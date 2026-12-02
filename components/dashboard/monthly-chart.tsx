import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MonthlyTrendChart } from "@/components/reports/monthly-trend-chart";

export function MonthlyChart({ data }: { data: { month: string; count: number }[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Monthly borrowing statistics</CardTitle>
      </CardHeader>
      <CardContent>
        <MonthlyTrendChart data={data} />
      </CardContent>
    </Card>
  );
}
