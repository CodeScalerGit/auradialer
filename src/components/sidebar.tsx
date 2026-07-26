 "use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  Briefcase,
  UserCog,
  Users,
  TrendingUp,
  Settings,
  Menu,
  X,
  type LucideIcon,
} from "lucide-react";
import type { NavItem, IconKey } from "@/lib/nav-config";

const ICONS: Record<IconKey, LucideIcon> = {
  dashboard: LayoutDashboard,
  organizations: Building2,
  companies: Briefcase,
  managers: UserCog,
  employees: Users,
  leads: TrendingUp,
  settings: Settings,
};

interface SidebarProps {
  items: NavItem[];
  userName: string;
  userEmail: string | null;
   orgName: string | null;
}

export function Sidebar({ items, userName, orgName , userEmail }: SidebarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed left-4 top-4 z-[60] inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#090910]/90 px-4 py-3 text-sm font-semibold text-white shadow-[0_18px_40px_rgba(0,0,0,0.35)] backdrop-blur-xl md:hidden"
        aria-label="Open navigation menu"
      >
        <Menu className="h-4 w-4" />
        Menu
      </button>

      {open ? (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-black/55 backdrop-blur-sm md:hidden"
        />
      ) : null}

      <aside
        className={[
          "fixed inset-y-0 left-0 z-50 flex w-[290px] shrink-0 flex-col border-r border-white/10 bg-[#090910]/95 backdrop-blur-xl transition-transform duration-300 ease-out md:z-50 md:h-dvh md:translate-x-0 md:bg-[#090910]/80 md:overflow-hidden",
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0",
        ].join(" ")}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div className="flex items-center gap-4">
            <div className="h-5 w-5 rounded-full bg-[linear-gradient(135deg,#8b5cf6,#4f8dff)] shadow-[0_0_24px_rgba(105,111,255,0.5)]" />
            <p className="text-2xl font-semibold tracking-tight text-white">
              AuraDial
            </p>
          </div>

          <button
            type="button"
            onClick={() => setOpen(false)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-white/80 md:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

      {orgName && (
  <div className="border-b border-white/10 px-6 py-5">
    <div className="rounded-2xl border border-white/8 bg-white/5 px-4 py-3">
      <p className="text-[11px] uppercase tracking-[0.22em] text-white/35">
        Organization
      </p>
      <p className="mt-1 truncate text-sm font-semibold text-white">
        {orgName}
      </p>
    </div>
  </div>
)}

        <nav className="min-h-0 flex-1 space-y-2 overflow-y-auto px-4 py-5">
          {items.map((item) => {
            const Icon = ICONS[item.icon];
          
            const EXACT_MATCH_ROUTES = ["/dashboard", "/admin"];

const active = EXACT_MATCH_ROUTES.includes(item.href)
  ? pathname === item.href
  : pathname.startsWith(item.href);

  // done there ... dashboard are can be on 2 seprate routes !!! 

            return (
              <Link
                key={item.href}
                href={item.href}
                className={[
                  "group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-all duration-200",
                  active
                    ? "border border-violet-400/20 bg-[linear-gradient(135deg,rgba(139,92,246,0.2),rgba(79,141,255,0.12))] text-white shadow-[0_0_30px_rgba(100,90,255,0.18)]"
                    : "border border-transparent text-white/60 hover:border-white/8 hover:bg-white/5 hover:text-white",
                ].join(" ")}
              >
                <Icon
                  className={[
                    "h-4 w-4 shrink-0 transition-colors",
                    active
                      ? "text-violet-300"
                      : "text-white/45 group-hover:text-white/80",
                  ].join(" ")}
                />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 px-5 py-5">
          <div className="rounded-2xl border border-white/8 bg-white/5 px-4 py-3">
            <p className="text-[11px] uppercase tracking-[0.22em] text-white/35">
              Signed in as
            </p>
            <p className="mt-1 truncate text-sm font-semibold text-white">
              {userName}
            </p>
             <p className="mt-0.5 truncate text-xs text-white/45">
  {userEmail}
</p>
          </div>
        </div>
      </aside>
    </>
  );
}

// issi se kaam ho ho jayega kyaa ??? 