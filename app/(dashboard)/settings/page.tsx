import Link from "next/link";
import { Users, ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { Card, CardContent } from "@/components/ui/card";

export default function SettingsPage() {
  return (
    <div>
      <PageHeader title="Settings" description="Manage who can access Cycle Bank." />

      <Link href="/settings/teachers">
        <Card className="transition-colors hover:border-secondary">
          <CardContent className="flex items-center gap-4">
            <div className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
              <Users className="size-5" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-foreground">Teachers &amp; administrators</p>
              <p className="text-sm text-muted-foreground">Add or review teacher accounts that can operate Cycle Bank.</p>
            </div>
            <ChevronRight className="size-5 text-muted-foreground" />
          </CardContent>
        </Card>
      </Link>
    </div>
  );
}
