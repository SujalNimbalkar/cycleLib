import { PageHeader } from "@/components/common/page-header";
import { PrintButton } from "@/components/common/print-button";
import { MembershipCard } from "@/components/qr/membership-card";
import { listStudents } from "@/lib/services/students.service";
import { requireUser } from "@/lib/firebase/session";

export default async function StudentCardsPage() {
  const user = await requireUser();
  const students = await listStudents(user.schoolId, { status: "Active" });

  return (
    <div>
      <div className="no-print">
        <PageHeader
          title="Print membership cards"
          description={`${students.length} active student card${students.length === 1 ? "" : "s"} ready to print.`}
          actions={<PrintButton label="Print all cards" />}
        />
      </div>
      <div className="flex flex-wrap gap-4">
        {students.map((student) => (
          <MembershipCard key={student.studentId} student={student} />
        ))}
      </div>
    </div>
  );
}
