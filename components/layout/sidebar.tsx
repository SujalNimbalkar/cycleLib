import { Bike } from "lucide-react";
import { NavList } from "@/components/layout/nav-list";
import { LogoutButton } from "@/components/layout/logout-button";
import type { AppUser } from "@/lib/types/user.types";

export function Sidebar({ user }: { user: AppUser }) {
  return (
    <aside className="hidden md:flex md:w-16 lg:w-64 shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground">
      <div className="flex h-16 items-center gap-2 px-3 lg:px-4">
        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
          <Bike className="size-5" />
        </div>
        <span className="hidden lg:inline text-lg font-semibold">Cycle Bank</span>
      </div>

      <div className="flex-1 overflow-y-auto px-2 lg:px-3">
        <div className="md:block lg:hidden">
          <NavList collapsed />
        </div>
        <div className="hidden lg:block">
          <NavList />
        </div>
      </div>

      <div className="border-t border-sidebar-border p-2 lg:p-3 space-y-2">
        <div className="hidden lg:block px-1 text-xs text-sidebar-foreground/60">
          <p className="truncate font-medium text-sidebar-foreground">{user.name}</p>
          <p className="truncate capitalize">{user.role}</p>
        </div>
        <div className="md:block lg:hidden">
          <LogoutButton collapsed />
        </div>
        <div className="hidden lg:block">
          <LogoutButton />
        </div>
      </div>
    </aside>
  );
}
