import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MostBorrowedChart } from "@/components/reports/most-borrowed-chart";

export function MostUsedBicycles({
  data,
}: {
  data: { bicycleId: string; brand?: string; count: number }[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Most frequently used bicycles</CardTitle>
      </CardHeader>
      <CardContent>
        <MostBorrowedChart data={data} />
      </CardContent>
    </Card>
  );
}
