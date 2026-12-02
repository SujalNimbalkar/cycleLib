import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const STATUS_STYLES: Record<string, string> = {
  Active: "bg-success/10 text-success",
  Available: "bg-success/10 text-success",
  Completed: "bg-success/10 text-success",
  completed: "bg-success/10 text-success",

  Borrowed: "bg-secondary/10 text-secondary",
  active: "bg-secondary/10 text-secondary",
  "In Progress": "bg-secondary/10 text-secondary",

  Pending: "bg-warning/10 text-warning",
  Maintenance: "bg-warning/10 text-warning",

  Inactive: "bg-destructive/10 text-destructive",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <Badge variant="outline" className={cn("border-transparent font-medium", STATUS_STYLES[status])}>
      {status}
    </Badge>
  );
}
