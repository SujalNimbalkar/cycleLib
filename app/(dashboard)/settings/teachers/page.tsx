import { UserPlus } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { LinkButton } from "@/components/common/link-button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { listTeachers } from "@/lib/services/users.service";
import { requireUser } from "@/lib/firebase/session";

export default async function TeachersPage() {
  const currentUser = await requireUser();
  const teachers = await listTeachers(currentUser.schoolId);

  return (
    <div>
      <PageHeader
        title="Teachers & administrators"
        description="Everyone listed here can log in and operate Cycle Bank."
        actions={
          currentUser.role === "admin" ? (
            <LinkButton href="/settings/teachers/new">
              <UserPlus className="size-4" />
              Add teacher
            </LinkButton>
          ) : undefined
        }
      />

      {/* Mobile: stacked cards */}
      <div className="space-y-3 md:hidden">
        {teachers.map((teacher) => (
          <div key={teacher.uid} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-medium text-foreground">{teacher.name}</p>
                <p className="truncate text-sm text-muted-foreground">{teacher.email}</p>
              </div>
              <Badge variant="outline" className="shrink-0 capitalize">
                {teacher.role}
              </Badge>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop: table */}
      <div className="hidden overflow-x-auto rounded-xl border border-border bg-card md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {teachers.map((teacher) => (
              <TableRow key={teacher.uid}>
                <TableCell className="font-medium">{teacher.name}</TableCell>
                <TableCell className="text-muted-foreground">{teacher.email}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="capitalize">
                    {teacher.role}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
