import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/common/empty-state";
import { formatRelative } from "@/lib/utils/date";

export function RecentActivity({
  items,
}: {
  items: { transactionId: string; studentName: string; bicycleId: string; bicycleBrand: string; issueDate: string }[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Recent borrowing activity</CardTitle>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <EmptyState icon={ArrowUpRight} title="No activity yet" />
        ) : (
          <ul className="space-y-3">
            {items.map((item) => (
              <li key={item.transactionId} className="flex items-center justify-between text-sm">
                <div>
                  <p className="font-medium text-foreground">{item.studentName}</p>
                  <Link href={`/bicycles/${item.bicycleId}`} className="text-muted-foreground hover:underline">
                    {item.bicycleId} {item.bicycleBrand && `· ${item.bicycleBrand}`}
                  </Link>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">{formatRelative(item.issueDate)}</span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
