import { UserPlus, IdCard } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { LinkButton } from "@/components/common/link-button";
import { StudentFilters } from "@/components/students/student-filters";
import { StudentTable } from "@/components/students/student-table";
import {
  listDistinctClasses,
  listDistinctVillages,
  listStudents,
} from "@/lib/services/students.service";
import { studentFilterSchema } from "@/lib/validations/student.schema";
import { requireUser } from "@/lib/firebase/session";

export default async function StudentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const filters = studentFilterSchema.parse({
    search: typeof params.search === "string" ? params.search : undefined,
    village: typeof params.village === "string" ? params.village : undefined,
    class: typeof params.class === "string" ? params.class : undefined,
    status: typeof params.status === "string" ? params.status : undefined,
  });

  const [students, villages, classes] = await Promise.all([
    listStudents(user.schoolId, filters),
    listDistinctVillages(user.schoolId),
    listDistinctClasses(user.schoolId),
  ]);

  return (
    <div>
      <PageHeader
        title="Students"
        description={`${students.length} student${students.length === 1 ? "" : "s"} registered.`}
        actions={
          <>
            <LinkButton href="/students/cards" variant="outline">
              <IdCard className="size-4" />
              Print cards
            </LinkButton>
            <LinkButton href="/students/new">
              <UserPlus className="size-4" />
              Register student
            </LinkButton>
          </>
        }
      />
      <StudentFilters villages={villages} classes={classes} />
      <StudentTable students={students} />
    </div>
  );
}
