"use client";

import { useState } from "react";
import { Bike, Menu } from "lucide-react";
import { NavList } from "@/components/layout/nav-list";
import { LogoutButton } from "@/components/layout/logout-button";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { AppUser } from "@/lib/types/user.types";

export function Topbar({ user }: { user: AppUser }) {
  const [open, setOpen] = useState(false);

  return (
    <header className="flex h-14 items-center justify-between border-b border-border bg-card px-4 md:hidden">
      <div className="flex items-center gap-2">
        <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Bike className="size-4" />
        </div>
        <span className="font-semibold">Cycle Bank</span>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger render={<Button variant="ghost" size="icon" />}>
          <Menu className="size-5" />
          <span className="sr-only">Open menu</span>
        </SheetTrigger>
        <SheetContent side="left" className="flex flex-col bg-sidebar text-sidebar-foreground border-sidebar-border">
          <SheetHeader>
            <SheetTitle className="text-sidebar-foreground">Cycle Bank</SheetTitle>
            <p className="text-xs text-sidebar-foreground/60">
              {user.name} &middot; <span className="capitalize">{user.role}</span>
            </p>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-3">
            <NavList onNavigate={() => setOpen(false)} />
          </div>
          <div className="border-t border-sidebar-border p-3">
            <LogoutButton />
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
