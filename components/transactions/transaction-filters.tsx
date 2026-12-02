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

export function TransactionFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = useDebouncedSearchParam("search");

  return (
    <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-end">
      <div className="relative w-full sm:max-w-sm sm:min-w-[200px] sm:flex-1">
        <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by student or bicycle"
          className="pl-8"
          value={search.value}
          onChange={(e) => search.onChange(e.target.value)}
        />
      </div>

      <Select
        value={searchParams.get("status") ?? "all"}
        onValueChange={(v) => setSearchParam(router, pathname, searchParams, "status", v === "all" ? undefined : v)}
      >
        <SelectTrigger className="w-full sm:w-auto">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All</SelectItem>
          <SelectItem value="active">Active</SelectItem>
          <SelectItem value="completed">Completed</SelectItem>
        </SelectContent>
      </Select>

      <div className="grid grid-cols-2 gap-2 sm:flex sm:gap-2">
        <div>
          <label className="mb-1 block text-xs text-muted-foreground">From</label>
          <Input
            type="date"
            className="w-full"
            value={searchParams.get("from") ?? ""}
            onChange={(e) => setSearchParam(router, pathname, searchParams, "from", e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-muted-foreground">To</label>
          <Input
            type="date"
            className="w-full"
            value={searchParams.get("to") ?? ""}
            onChange={(e) => setSearchParam(router, pathname, searchParams, "to", e.target.value)}
          />
        </div>
      </div>
    </div>
  );
}
