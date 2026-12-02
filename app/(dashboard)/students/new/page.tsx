import { PageHeader } from "@/components/common/page-header";
import { StudentForm } from "@/components/students/student-form";

export default function NewStudentPage() {
  return (
    <div>
      <PageHeader title="Register student" description="Add a new student to the programme." />
      <StudentForm />
    </div>
  );
}
