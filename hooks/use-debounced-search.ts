import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useCallback, useRef, useState } from "react";

/**
 * Keeps a single query param in sync with the URL, debounced on each keystroke.
 * Used for the free-text search box on list pages (students/bicycles/maintenance).
 */
export function useDebouncedSearchParam(key: string, delayMs = 400) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(searchParams.get(key) ?? "");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const onChange = useCallback(
    (next: string) => {
      setValue(next);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        const params = new URLSearchParams(searchParams.toString());
        if (next) params.set(key, next);
        else params.delete(key);
        router.replace(`${pathname}?${params.toString()}`);
      }, delayMs);
    },
    [key, delayMs, pathname, router, searchParams]
  );

  return { value, onChange };
}

export function setSearchParam(
  router: ReturnType<typeof useRouter>,
  pathname: string,
  searchParams: URLSearchParams,
  key: string,
  value: string | null | undefined
) {
  const params = new URLSearchParams(searchParams.toString());
  if (value) params.set(key, value);
  else params.delete(key);
  router.replace(`${pathname}?${params.toString()}`);
}
