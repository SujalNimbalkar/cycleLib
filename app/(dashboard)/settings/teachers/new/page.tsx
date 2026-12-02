import { PageHeader } from "@/components/common/page-header";
import { TeacherForm } from "@/components/settings/teacher-form";
import { requireAdmin } from "@/lib/firebase/session";

export default async function NewTeacherPage() {
  await requireAdmin();

  return (
    <div>
      <PageHeader title="Add teacher" description="Create a login for another teacher or administrator." />
      <TeacherForm />
    </div>
  );
}
