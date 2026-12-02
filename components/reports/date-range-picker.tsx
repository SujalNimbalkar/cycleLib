"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { setSearchParam } from "@/hooks/use-debounced-search";

export function DateRangePicker() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (
    <div className="mb-6 grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-end">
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
  );
}
