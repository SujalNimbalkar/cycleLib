import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/common/empty-state";
import { StatusBadge } from "@/components/common/status-badge";

export function MaintenanceAlerts({
  items,
}: {
  items: { maintenanceId: string; bicycleId: string; category: string; status: string }[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Maintenance alerts</CardTitle>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <EmptyState icon={AlertTriangle} title="No pending repairs" />
        ) : (
          <ul className="space-y-3">
            {items.map((item) => (
              <li key={item.maintenanceId} className="flex items-center justify-between text-sm">
                <Link href={`/maintenance/${item.maintenanceId}`} className="font-medium text-secondary hover:underline">
                  {item.bicycleId} — {item.category}
                </Link>
                <StatusBadge status={item.status} />
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
