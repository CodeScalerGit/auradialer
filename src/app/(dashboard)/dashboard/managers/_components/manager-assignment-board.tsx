"use client";

import { useState } from "react";
import { Building2, Mail, RefreshCcw, Trash2, UserCog } from "lucide-react";

export interface ManagerCardData {
  id: string;
  name: string;
  email: string;
  company: string;
  teamSize: number;
  joined: string;
  initials: string;
}

export interface CompanyOption {
  id: string;
  name: string;
}

export function ManagerAssignmentBoard({
  managers,
  companies,
}: {
  managers: ManagerCardData[];
  companies: CompanyOption[];
}) {
  const [visibleManagers, setVisibleManagers] = useState(managers);
  const [selectedCompanyByManager, setSelectedCompanyByManager] = useState<
    Record<string, string>
  >(() =>
    Object.fromEntries(
      managers.map((manager) => [
        manager.id,
        manager.company === "Unassigned" ? "None" : manager.company,
      ]),
    ),
  );
  const [assignedCompanyByManager, setAssignedCompanyByManager] = useState<
    Record<string, string>
  >(() =>
    Object.fromEntries(
      managers.map((manager) => [
        manager.id,
        manager.company === "Unassigned" ? "None" : manager.company,
      ]),
    ),
  );

  return (
    <section className="rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] p-5">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-white">
            Company managers
          </h2>
          <p className="mt-1 text-sm text-white/45">
            Pick a company from the dropdown, then assign it to the manager on
            the same card.
          </p>
        </div>

        <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.22em] text-white/45">
          {visibleManagers.length} cards
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {visibleManagers.map((manager) => {
          const selectedCompany = selectedCompanyByManager[manager.id] ?? "";
          const assignedCompany = assignedCompanyByManager[manager.id] ?? "";
          const isActive = assignedCompany !== "None";

          return (
            <article
              key={manager.id}
              className="min-w-0 rounded-[26px] border border-white/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.07),rgba(255,255,255,0.03))] p-5 shadow-[0_18px_40px_rgba(0,0,0,0.18)]"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-[linear-gradient(135deg,rgba(91,140,255,0.22),rgba(139,92,246,0.22))] text-sm font-semibold text-white">
                    {manager.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      {manager.name}
                    </p>
                    <p className="truncate text-xs text-white/40">
                      Joined {manager.joined}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <span
                    className={[
                      "inline-flex rounded-full px-3 py-1 text-xs font-semibold",
                      isActive
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-amber-500/15 text-amber-300",
                    ].join(" ")}
                  >
                    {isActive ? "Active" : "Available"}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setVisibleManagers((current) =>
                        current.filter((item) => item.id !== manager.id),
                      );
                      setSelectedCompanyByManager((current) => {
                        const next = { ...current };
                        delete next[manager.id];
                        return next;
                      });
                      setAssignedCompanyByManager((current) => {
                        const next = { ...current };
                        delete next[manager.id];
                        return next;
                      });
                    }}
                    className="inline-flex items-center gap-2 rounded-full border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300 transition-colors hover:bg-rose-500/15"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="min-w-0 rounded-2xl border border-white/8 bg-white/5 px-4 py-3">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-white/35">
                    Email
                  </p>
                  <p className="mt-2 flex min-w-0 items-center gap-2 text-sm text-white/75">
                    <Mail className="h-4 w-4 text-white/30" />
                    <span className="min-w-0 break-all">{manager.email}</span>
                  </p>
                </div>
                <div className="min-w-0 rounded-2xl border border-white/8 bg-white/5 px-4 py-3">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-white/35">
                    Team size
                  </p>
                  <p className="mt-2 flex min-w-0 items-center gap-2 text-sm text-white/75">
                    <UserCog className="h-4 w-4 text-white/30" />
                    {manager.teamSize > 0
                      ? `${manager.teamSize} agents`
                      : "No team yet"}
                  </p>
                </div>
              </div>

              <div className="mt-4 min-w-0 rounded-2xl border border-white/8 bg-white/4 px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-white/35">
                    Current company
                  </p>
                  <Building2 className="h-4 w-4 text-violet-300/80" />
                </div>
                <p className="mt-2 truncate text-sm font-semibold text-white">
                  {isActive ? assignedCompany : "Unassigned"}
                </p>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                <label className="space-y-2">
                  <span className="block text-[11px] uppercase tracking-[0.22em] text-white/35">
                    Select company
                  </span>
                  <select
                    value={selectedCompany}
                    onChange={(event) =>
                      setSelectedCompanyByManager((current) => ({
                        ...current,
                        [manager.id]: event.target.value,
                      }))
                    }
                    className="w-full rounded-2xl border border-white/10 bg-[#0d0d15] px-4 py-3 text-sm text-white outline-none transition-colors focus:border-violet-400/40"
                  >
                    <option value="None">None</option>
                    {companies.map((company) => (
                      <option key={company.id} value={company.name}>
                        {company.name}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="button"
                  onClick={() =>
                    setAssignedCompanyByManager((current) => ({
                      ...current,
                      [manager.id]:
                        selectedCompany === "None" ? "None" : selectedCompany,
                    }))
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/8"
                >
                  <RefreshCcw className="h-4 w-4" />
                  Assign
                </button>
              </div>

              <p className="mt-3 text-xs text-white/38">
                {isActive
                  ? `Mock assigned to ${assignedCompany}.`
                  : "Select a company to prepare an assignment."}
              </p>
            </article>
          );
        })}
      </div>

    </section>
  );
}
