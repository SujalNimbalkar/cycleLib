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

export function BicycleFilters({ locations }: { locations: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = useDebouncedSearchParam("search");

  return (
    <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
      <div className="relative w-full sm:max-w-sm sm:min-w-[200px] sm:flex-1">
        <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by ID, brand, or model"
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
            <SelectItem value="Available">Available</SelectItem>
            <SelectItem value="Borrowed">Borrowed</SelectItem>
            <SelectItem value="Maintenance">Maintenance</SelectItem>
            <SelectItem value="Inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={searchParams.get("location") ?? "all"}
          onValueChange={(v) => setSearchParam(router, pathname, searchParams, "location", v === "all" ? undefined : v)}
        >
          <SelectTrigger className="w-full sm:w-auto">
            <SelectValue placeholder="Location" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All locations</SelectItem>
            {locations.map((loc) => (
              <SelectItem key={loc} value={loc}>
                {loc}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
