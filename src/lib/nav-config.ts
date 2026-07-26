// src/lib/nav-config.ts
import type { Role } from "./types";

export type IconKey =
  | "dashboard"
  | "organizations"
  | "companies"
  | "managers"
  | "employees"
  | "leads"
  | "settings";

export interface NavItem {
  label: string;
  href: string;
  icon: IconKey;
  roles: Role[];
}

export const NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: "dashboard",
    roles: ["org-manager", "company-manager", "employee"],
  },
  {
    label: "Dashboard",
    href: "/admin",
    icon: "dashboard",
    roles: ["platform-admin"],
  },
  {
    label: "Organizations",
    href: "/admin/organizations",
    icon: "organizations",
    roles: ["platform-admin"],
  },
  {
    label: "Companies",
    href: "/dashboard/companies",
    icon: "companies",
    roles: ["org-manager"],
  },
  {
    label: "Managers",
    href: "/dashboard/managers",
    icon: "managers",
    roles: ["org-manager"],
  },
  {
    label: "Employees",
    href: "/dashboard/employee",
    icon: "employees",
    roles: ["company-manager"],
  },
  {
    label: "Leads",
    href: "/dashboard/leads",
    icon: "leads",
    roles: ["employee"],
  },
  {
    label: "Settings",
    href: "/dashboard/settings",
    icon: "settings",
    roles: ["org-manager", "company-manager", "employee"],
  },
  {
    label: "Settings",
    href: "/admin/settings",
    icon: "settings",
    roles: ["platform-admin"],
  },
];

export function getNavForRole(role: Role): NavItem[] {
  return NAV_ITEMS.filter((item) => item.roles.includes(role));
}