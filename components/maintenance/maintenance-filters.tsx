"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDebouncedSearchParam, setSearchParam } from "@/hooks/use-debounced-search";
import { maintenanceCategories } from "@/lib/validations/maintenance.schema";

export function MaintenanceFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = useDebouncedSearchParam("search");

  return (
    <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
      <div className="relative w-full sm:max-w-sm sm:min-w-[200px] sm:flex-1">
        <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by bicycle ID or description"
          className="pl-8"
          value={search.value}
          onChange={(e) => search.onChange(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-2 gap-2 sm:flex sm:gap-2">
        <Select
          value={searchParams.get("status") ?? "all"}
          onValueChange={(v) => setSearchParam(router, pathname, searchParams, "status", v === "all" ? undefined : v)}
        >
          <SelectTrigger className="w-full sm:w-auto">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="Pending">Pending</SelectItem>
            <SelectItem value="In Progress">In Progress</SelectItem>
            <SelectItem value="Completed">Completed</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={searchParams.get("category") ?? "all"}
          onValueChange={(v) => setSearchParam(router, pathname, searchParams, "category", v === "all" ? undefined : v)}
        >
          <SelectTrigger className="w-full sm:w-auto">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {maintenanceCategories.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
