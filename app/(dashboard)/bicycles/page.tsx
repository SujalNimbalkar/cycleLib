import { Plus, Tag } from "lucide-react";
import { PageHeader } from "@/components/common/page-header";
import { LinkButton } from "@/components/common/link-button";
import { BicycleFilters } from "@/components/bicycles/bicycle-filters";
import { BicycleTable } from "@/components/bicycles/bicycle-table";
import { listBicycles, listDistinctLocations } from "@/lib/services/bicycles.service";
import { bicycleFilterSchema } from "@/lib/validations/bicycle.schema";
import { requireUser } from "@/lib/firebase/session";

export default async function BicyclesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const filters = bicycleFilterSchema.parse({
    search: typeof params.search === "string" ? params.search : undefined,
    status: typeof params.status === "string" ? params.status : undefined,
    location: typeof params.location === "string" ? params.location : undefined,
  });

  const [bicycles, locations] = await Promise.all([
    listBicycles(user.schoolId, filters),
    listDistinctLocations(user.schoolId),
  ]);

  return (
    <div>
      <PageHeader
        title="Bicycles"
        description={`${bicycles.length} bicycle${bicycles.length === 1 ? "" : "s"} in the fleet.`}
        actions={
          <>
            <LinkButton href="/bicycles/labels" variant="outline">
              <Tag className="size-4" />
              Print labels
            </LinkButton>
            <LinkButton href="/bicycles/new">
              <Plus className="size-4" />
              Register bicycle
            </LinkButton>
          </>
        }
      />
      <BicycleFilters locations={locations} />
      <BicycleTable bicycles={bicycles} />
    </div>
  );
}
