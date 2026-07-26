import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  ChevronRight,
  CircleCheckBig,
  PhoneCall,
  TrendingUp,
  Users2,
} from "lucide-react";
import type { CurrentUser } from "@/lib/get-current-user";

interface RecentCompany {
  id: string;
  name: string;
  manager: string | null;
  employees: number;
  createdAgo: string;
  hasManager: boolean;
}

interface UnassignedCompany {
  id: string;
  name: string;
  createdAgo: string;
}

function initials(name: string) {
  return name
    .split(" ")
    .map((word) => word[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function OrgManagerHome({
  user,
  companiesCount,
  totalEmployees,
  totalCalls,
  recentCompanies,
  unassignedCompanies,
   managersAssigned,
}: {
  user: CurrentUser;
  companiesCount: number;
  totalEmployees: number;
  totalCalls: number;
  recentCompanies: RecentCompany[];
  unassignedCompanies: UnassignedCompany[];
  managersAssigned: number;
}) {
  const metrics = [
    { label: "Companies", value: companiesCount, hint: "", icon: Building2 },
    { label: "Team members", value: totalEmployees, hint: "", icon: Users2 },
    { label: "Active agents", value: 0, hint: "Coming soon", icon: CircleCheckBig },
    { label: "Calls this month", value: totalCalls, hint: "", icon: PhoneCall },
    { label: "Leads generated", value: 0, hint: "Coming soon", icon: TrendingUp },
  ];

  const outcomeRows = [
    { label: "Sale completed", value: "—", tone: "emerald" as const },
    { label: "Follow-up needed", value: "—", tone: "amber" as const },
    { label: "No answer", value: "—", tone: "rose" as const },
  ];

  return (
    <div className="space-y-8 pb-10">
      <section className="relative overflow-hidden rounded-[32px] border border-white/10 bg-[linear-gradient(180deg,rgba(19,19,27,0.96),rgba(12,12,18,0.9))] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-8">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(124,96,255,0.2),transparent_26%),radial-gradient(circle_at_20%_0%,rgba(66,133,255,0.12),transparent_28%)]" />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.22em] text-white/50">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.65)]" />
              Org at a glance
            </div>

            <div className="space-y-2">
              <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Welcome, {user.name}
              </h1>
              <p className="max-w-2xl text-sm leading-6 text-white/55 sm:text-base">
                {user.organization.name} keeps track of companies, managers, and daily operations from one
                clean command center.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/dashboard/companies/new"
                className="inline-flex items-center gap-2 rounded-full bg-[linear-gradient(135deg,#8b5cf6,#5b8cff)] px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_40px_rgba(110,90,255,0.28)] transition-transform hover:-translate-y-0.5"
              >
                <ArrowRight className="h-4 w-4 rotate-180" />
                Add company
              </Link>
              <Link
                href="/dashboard/companies"
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white/80 transition-colors hover:bg-white/8 hover:text-white"
              >
                View companies
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="grid min-w-[320px] gap-3 rounded-[28px] border border-white/8 bg-black/15 p-4 backdrop-blur-sm sm:grid-cols-2 lg:w-[360px] lg:grid-cols-1">
            <div className="flex items-center justify-between rounded-2xl border border-white/8 bg-white/5 px-4 py-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-white/35">
                  Managers assigned
                </p>
                <p className="mt-1 text-2xl font-semibold text-white">{managersAssigned}</p>
              </div>
              <CircleCheckBig className="h-5 w-5 text-emerald-400" />
            </div>
            <div className="flex items-center justify-between rounded-2xl border border-white/8 bg-white/5 px-4 py-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-white/35">
                  Employees
                </p>
                <p className="mt-1 text-2xl font-semibold text-white">{totalEmployees}</p>
              </div>
              <Users2 className="h-5 w-5 text-sky-400" />
            </div>
          </div>
        </div>
      </section>

      <section>
        <SectionLabel>Org at a glance</SectionLabel>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {metrics.map((metric) => (
            <MetricCard key={metric.label} {...metric} />
          ))}
        </div>
      </section>

      <section>
        <SectionLabel>Activity</SectionLabel>
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.7fr_1fr]">
          <Panel title="Calls - last 30 days" subtitle="Live trend across your team">
            <div className="flex h-56 items-end gap-3 rounded-[28px] border border-white/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.05),rgba(255,255,255,0.02))] p-4">
              {[26, 34, 31, 46, 42, 53, 50, 61, 58, 68, 65, 74].map((height, index) => (
                <div key={index} className="flex flex-1 items-end">
                  <div
                    className="w-full rounded-t-full bg-[linear-gradient(180deg,#5b8cff,#7b5cff)]"
                    style={{ height: `${height}%` }}
                  />
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between text-sm text-white/45">
              <span>1 week ago</span>
              <span>Today</span>
            </div>
          </Panel>

          <Panel title="Call outcomes" subtitle="What happened in recent calls">
            <div className="space-y-3">
              {outcomeRows.map((row) => (
                <OutcomeRow key={row.label} {...row} />
              ))}
            </div>
            <div className="mt-5 rounded-2xl border border-white/8 bg-white/5 p-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-white/55">Avg quality</p>
                <p className="text-lg font-semibold text-sky-300">—</p>
              </div>
              <p className="mt-2 text-xs leading-5 text-white/40">
                Data coming soon once calls start flowing in.
              </p>
            </div>
          </Panel>
        </div>
      </section>

      {unassignedCompanies.length > 0 && (
        <section>
          <SectionLabel>Needs attention</SectionLabel>
          <div className="overflow-hidden rounded-[28px] border border-amber-500/20 bg-[linear-gradient(180deg,rgba(255,204,112,0.08),rgba(255,255,255,0.04))] shadow-[0_20px_60px_rgba(0,0,0,0.2)]">
            <div className="flex items-center gap-3 border-b border-amber-400/10 px-5 py-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500/15">
                <AlertTriangle className="h-4 w-4 text-amber-300" />
              </div>
              <div>
                <p className="text-sm font-semibold text-white">
                  {unassignedCompanies.length} companies still need a manager
                </p>
                <p className="text-xs text-white/45">
                  Assign managers before they start collecting leads.
                </p>
              </div>
            </div>

            <div className="divide-y divide-white/8">
              {unassignedCompanies.map((company) => (
                <div
                  key={company.id}
                  className="flex flex-col gap-4 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/6 text-sm font-semibold text-white/85">
                      {initials(company.name)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {company.name}
                      </p>
                      <p className="text-xs text-white/40">
                        Created {company.createdAgo}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={`/dashboard/companies/${company.id}/assign-manager`}
                    className="inline-flex items-center gap-2 self-start rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-white/80 transition-colors hover:bg-white/8"
                  >
                    Assign manager
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section>
        <SectionLabel>Recent companies</SectionLabel>
        <div className="overflow-hidden rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))]">
          <div className="grid grid-cols-[1.6fr_1fr_0.8fr_0.7fr] gap-4 border-b border-white/8 px-5 py-4 text-[11px] uppercase tracking-[0.22em] text-white/35">
            <span>Company</span>
            <span>Manager</span>
            <span>Agents</span>
            <span>Calls (mo)</span>
          </div>

          {recentCompanies.length === 0 ? (
            <p className="px-5 py-6 text-sm text-white/40">No companies yet.</p>
          ) : (
            recentCompanies.map((company, index) => (
              <div
                key={company.id}
                className={`grid grid-cols-1 gap-4 px-5 py-4 sm:grid-cols-[1.6fr_1fr_0.8fr_0.7fr] sm:items-center ${
                  index > 0 ? "border-t border-white/8" : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl text-sm font-semibold ${
                      company.hasManager
                        ? "bg-[linear-gradient(135deg,rgba(91,140,255,0.22),rgba(139,92,246,0.22))] text-white"
                        : "bg-white/6 text-white/55"
                    }`}
                  >
                    {initials(company.name)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {company.name}
                    </p>
                    <p className="text-xs text-white/40">
                      Created {company.createdAgo}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-white/70">
                  {company.hasManager ? company.manager : "No manager"}
                </p>
                <p className="text-sm text-white/70">{company.employees}</p>
                <div className="flex items-center gap-2 text-sm">
                  <PhoneCall className="h-4 w-4 text-violet-300" />
                  <span className="text-white/80">
                    {company.hasManager ? "Active" : "Pending"}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

function MetricCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: number;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="rounded-[26px] border border-white/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] p-5 shadow-[0_18px_40px_rgba(0,0,0,0.18)]">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-white/55">{label}</p>
        <Icon className="h-4 w-4 text-white/30" />
      </div>
      <p className="mt-2 text-3xl font-semibold tracking-tight text-white">
        {value.toLocaleString()}
      </p>
      {hint && (
        <p className="mt-3 text-xs uppercase tracking-[0.2em] text-white/35">
          {hint}
        </p>
      )}
    </div>
  );
}

function Panel({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.07),rgba(255,255,255,0.03))] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.18)]">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        <p className="mt-1 text-sm text-white/45">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

function OutcomeRow({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: "emerald" | "amber" | "rose";
}) {
  const toneClass =
    tone === "emerald"
      ? "text-emerald-300"
      : tone === "amber"
        ? "text-amber-300"
        : "text-rose-300";

  return (
    <div className="flex items-center justify-between rounded-2xl border border-white/6 bg-white/4 px-4 py-3">
      <p className="text-sm font-medium text-white/65">{label}</p>
      <p className={`text-sm font-semibold ${toneClass}`}>{value}</p>
    </div>
  );
}

function SectionLabel({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={`mb-3 text-[11px] uppercase tracking-[0.28em] text-white/35 ${className}`}
    >
      {children}
    </p>
  );
}