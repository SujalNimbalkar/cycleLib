"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { setStudentStatusAction } from "@/app/(dashboard)/actions/students.actions";
import { StatusBadge } from "@/components/common/status-badge";
import { EmptyState } from "@/components/common/empty-state";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Users } from "lucide-react";
import type { Student } from "@/lib/types/student.types";

export function StudentTable({ students }: { students: Student[] }) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);

  if (students.length === 0) {
    return (
      <EmptyState
        icon={Users}
        title="No students found"
        description="Try adjusting your filters, or register a new student."
      />
    );
  }

  async function toggleStatus(student: Student) {
    setPendingId(student.studentId);
    const nextStatus = student.status === "Active" ? "Inactive" : "Active";
    const result = await setStudentStatusAction(student.studentId, nextStatus);
    setPendingId(null);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(`${student.name} is now ${nextStatus.toLowerCase()}.`);
    router.refresh();
  }

  return (
    <>
      {/* Mobile: stacked cards */}
      <div className="space-y-3 md:hidden">
        {students.map((student) => (
          <div key={student.studentId} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Link href={`/students/${student.studentId}`} className="font-medium text-foreground">
                  {student.name}
                </Link>
                <p className="font-mono text-xs text-secondary">{student.studentId}</p>
              </div>
              <StatusBadge status={student.status} />
            </div>
            <div className="mt-3 flex items-center justify-between gap-3 text-sm text-muted-foreground">
              <span>
                Class {student.class} · {student.village}
              </span>
              <div className="flex shrink-0 items-center gap-2">
                <span className="text-xs">Active</span>
                <Switch
                  checked={student.status === "Active"}
                  disabled={pendingId === student.studentId}
                  onCheckedChange={() => toggleStatus(student)}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop: table */}
      <div className="hidden overflow-x-auto rounded-xl border border-border bg-card md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Class</TableHead>
              <TableHead>Village</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Active</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {students.map((student) => (
              <TableRow key={student.studentId}>
                <TableCell className="font-mono text-xs">
                  <Link href={`/students/${student.studentId}`} className="text-secondary hover:underline">
                    {student.studentId}
                  </Link>
                </TableCell>
                <TableCell className="font-medium">
                  <Link href={`/students/${student.studentId}`}>{student.name}</Link>
                </TableCell>
                <TableCell>{student.class}</TableCell>
                <TableCell>{student.village}</TableCell>
                <TableCell>
                  <StatusBadge status={student.status} />
                </TableCell>
                <TableCell>
                  <Switch
                    checked={student.status === "Active"}
                    disabled={pendingId === student.studentId}
                    onCheckedChange={() => toggleStatus(student)}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </>
  );
}
