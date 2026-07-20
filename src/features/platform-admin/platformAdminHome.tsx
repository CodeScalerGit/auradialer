import {
  Building2,
  CircleCheckBig,
  Users2,
  UserCog,
  TrendingUp,
} from "lucide-react";
import type { CurrentUser } from "@/lib/get-current-user";

interface RecentOrg {
  id: string;
  name: string;
  manager: string;
  companiesCount: number;
  createdAgo: string;
}

function initials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function PlatformAdminHome({
  user,
  organizationsCount,
  orgManagersCount,
  companiesCount,
  employeesCount,
  orgsWithoutCompanies,
  newThisWeek,
  recentOrganizations,
}: {
  user: CurrentUser;
  organizationsCount: number;
  orgManagersCount: number;
  companiesCount: number;
  employeesCount: number;
  orgsWithoutCompanies: number;
  newThisWeek: number;
  recentOrganizations: RecentOrg[];
}) {
  const metrics = [
    {
      label: "Organizations",
      value: organizationsCount,
      hint: newThisWeek > 0 ? `+${newThisWeek} this week` : "",
      icon: Building2,
    },
    { label: "Org Managers", value: orgManagersCount, hint: "", icon: UserCog },
    { label: "Companies (platform-wide)", value: companiesCount, hint: "", icon: CircleCheckBig },
    { label: "Employees (platform-wide)", value: employeesCount, hint: "", icon: Users2 },
  ];

  return (
    <div className="space-y-8 pb-10">
      <section className="relative overflow-hidden rounded-[32px] border border-white/10 bg-[linear-gradient(180deg,rgba(19,19,27,0.96),rgba(12,12,18,0.9))] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-8">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(124,96,255,0.2),transparent_26%),radial-gradient(circle_at_20%_0%,rgba(66,133,255,0.12),transparent_28%)]" />

        <div className="relative space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.22em] text-white/50">
            <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.65)]" />
            Platform at a glance
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Welcome, {user.name}
            </h1>
            <p className="max-w-2xl text-sm leading-6 text-white/55 sm:text-base">
              Every organization on the platform, their managers, and overall activity in one view.
            </p>
          </div>
        </div>
      </section>

      <section>
        <p className="mb-3 text-[11px] uppercase tracking-[0.28em] text-white/35">
          Platform at a glance
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {metrics.map((m) => (
            <div
              key={m.label}
              className="rounded-[26px] border border-white/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] p-5 shadow-[0_18px_40px_rgba(0,0,0,0.18)]"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-white/55">{m.label}</p>
                <m.icon className="h-4 w-4 text-white/30" />
              </div>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-white">
                {m.value.toLocaleString()}
              </p>
              {m.hint && (
                <p className="mt-3 text-xs uppercase tracking-[0.2em] text-white/35">
                  {m.hint}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      {orgsWithoutCompanies > 0 && (
        <section>
          <p className="mb-3 text-[11px] uppercase tracking-[0.28em] text-white/35">
            Getting started
          </p>
          <div className="flex items-center gap-3 rounded-[28px] border border-amber-500/20 bg-[linear-gradient(180deg,rgba(255,204,112,0.08),rgba(255,255,255,0.04))] px-5 py-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500/15">
              <TrendingUp className="h-4 w-4 text-amber-300" />
            </div>
            <p className="text-sm text-white/70">
              <span className="font-semibold text-white">{orgsWithoutCompanies}</span>{" "}
              {orgsWithoutCompanies === 1 ? "organization hasn't" : "organizations haven't"} created any companies yet.
            </p>
          </div>
        </section>
      )}

      <section>
        <p className="mb-3 text-[11px] uppercase tracking-[0.28em] text-white/35">
          Recent organizations
        </p>
        <div className="overflow-hidden rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))]">
          <div className="grid grid-cols-[1.6fr_1fr_0.8fr] gap-4 border-b border-white/8 px-5 py-4 text-[11px] uppercase tracking-[0.22em] text-white/35">
            <span>Organization</span>
            <span>Manager</span>
            <span>Companies</span>
          </div>

          {recentOrganizations.length === 0 ? (
            <p className="px-5 py-6 text-sm text-white/40">No organizations yet.</p>
          ) : (
            recentOrganizations.map((org, index) => (
              <div
                key={org.id}
                className={`grid grid-cols-1 gap-4 px-5 py-4 sm:grid-cols-[1.6fr_1fr_0.8fr] sm:items-center ${
                  index > 0 ? "border-t border-white/8" : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,rgba(91,140,255,0.22),rgba(139,92,246,0.22))] text-sm font-semibold text-white">
                    {initials(org.name)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{org.name}</p>
                    <p className="text-xs text-white/40">Created {org.createdAgo}</p>
                  </div>
                </div>
                <p className="text-sm text-white/70">{org.manager}</p>
                <p className="text-sm text-white/70">{org.companiesCount}</p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}