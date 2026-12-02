import { CheckCircle2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/common/status-badge";

export function ScanResultCard({
  title,
  subtitle,
  status,
  fields,
}: {
  title: string;
  subtitle?: string;
  status?: string;
  fields?: { label: string; value: string }[];
}) {
  return (
    <Card className="border-secondary/30 bg-secondary/5">
      <CardContent className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="size-5 text-success" />
            <div>
              <p className="font-semibold text-foreground">{title}</p>
              {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
            </div>
          </div>
          {status && <StatusBadge status={status} />}
        </div>
        {fields && fields.length > 0 && (
          <div className="grid grid-cols-2 gap-2 border-t border-border pt-3 text-sm">
            {fields.map((f) => (
              <div key={f.label}>
                <p className="text-xs text-muted-foreground">{f.label}</p>
                <p className="font-medium text-foreground">{f.value}</p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
