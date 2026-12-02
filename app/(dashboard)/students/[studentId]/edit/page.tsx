import { notFound } from "next/navigation";
import { PageHeader } from "@/components/common/page-header";
import { StudentForm } from "@/components/students/student-form";
import { getStudentById } from "@/lib/services/students.service";
import { requireUser } from "@/lib/firebase/session";

export default async function EditStudentPage({
  params,
}: {
  params: Promise<{ studentId: string }>;
}) {
  const user = await requireUser();
  const { studentId } = await params;
  const student = await getStudentById(user.schoolId, studentId);
  if (!student) notFound();

  return (
    <div>
      <PageHeader title={`Edit ${student.name}`} description={student.studentId} />
      <StudentForm student={student} />
    </div>
  );
}
