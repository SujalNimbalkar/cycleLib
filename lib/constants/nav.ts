import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Users,
  Bike,
  ScanLine,
  ArrowUpRight,
  ArrowDownLeft,
  History,
  Wrench,
  BarChart3,
  Settings,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Students", href: "/students", icon: Users },
  { label: "Bicycles", href: "/bicycles", icon: Bike },
  { label: "QR Scanner", href: "/scanner", icon: ScanLine },
  { label: "Issue Bicycle", href: "/issue", icon: ArrowUpRight },
  { label: "Return Bicycle", href: "/return", icon: ArrowDownLeft },
  { label: "Transactions", href: "/transactions", icon: History },
  { label: "Maintenance", href: "/maintenance", icon: Wrench },
  { label: "Reports", href: "/reports", icon: BarChart3 },
  { label: "Settings", href: "/settings", icon: Settings },
];
