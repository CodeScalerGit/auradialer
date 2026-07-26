"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, Mail, RefreshCcw, Trash2, UserCog, X } from "lucide-react";

export interface ManagerCardData {
  id: string;
  name: string;
  email: string;
  companies: { id: string; name: string }[];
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
  const router = useRouter();
  const [selectedCompany, setSelectedCompany] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function assign(managerId: string) {
    const companyId = selectedCompany[managerId];
    if (!companyId || companyId === "None") {
      setError("Pick a company first");
      return;
    }
    setError(null);
    setBusy(managerId);
    try {
      const res = await fetch("/api/managers/assign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ managerId, companyId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Assign failed");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(null);
    }
  }

  async function unassign(managerId: string, companyId: string) {
    setError(null);
    setBusy(managerId);
    try {
      const res = await fetch("/api/managers/assign", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ managerId, companyId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Unassign failed");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(null);
    }
  }

  return (
    <section className="rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] p-5">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-white">Company managers</h2>
          <p className="mt-1 text-sm text-white/45">
            Pick a company from the dropdown, then assign it to the manager on the same card.
          </p>
        </div>
        <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.22em] text-white/45">
          {managers.length} cards
        </div>
      </div>

      {error && <p className="mb-4 text-sm text-rose-300">{error}</p>}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {managers.map((manager) => {
          const isActive = manager.companies.length > 0;
          const isBusy = busy === manager.id;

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
                    <p className="truncate text-sm font-semibold text-white">{manager.name}</p>
                    <p className="truncate text-xs text-white/40">Joined {manager.joined}</p>
                  </div>
                </div>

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
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="min-w-0 rounded-2xl border border-white/8 bg-white/5 px-4 py-3">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-white/35">Email</p>
                  <p className="mt-2 flex min-w-0 items-center gap-2 text-sm text-white/75">
                    <Mail className="h-4 w-4 text-white/30" />
                    <span className="min-w-0 break-all">{manager.email}</span>
                  </p>
                </div>
                <div className="min-w-0 rounded-2xl border border-white/8 bg-white/5 px-4 py-3">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-white/35">Team size</p>
                  <p className="mt-2 flex min-w-0 items-center gap-2 text-sm text-white/75">
                    <UserCog className="h-4 w-4 text-white/30" />
                    {manager.teamSize > 0 ? `${manager.teamSize} agents` : "No team yet"}
                  </p>
                </div>
              </div>

              <div className="mt-4 min-w-0 rounded-2xl border border-white/8 bg-white/4 px-4 py-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[11px] uppercase tracking-[0.22em] text-white/35">
                    Current companies
                  </p>
                  <Building2 className="h-4 w-4 text-violet-300/80" />
                </div>

                {isActive ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {manager.companies.map((company) => (
                      <span
                        key={company.id}
                        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/80"
                      >
                        {company.name}
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => unassign(manager.id, company.id)}
                          className="text-rose-300/70 transition-colors hover:text-rose-300 disabled:opacity-40"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-white/50">Unassigned</p>
                )}
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
                <label className="space-y-2">
                  <span className="block text-[11px] uppercase tracking-[0.22em] text-white/35">
                    Select company
                  </span>
                  <select
                    value={selectedCompany[manager.id] ?? "None"}
                    onChange={(event) =>
                      setSelectedCompany((current) => ({
                        ...current,
                        [manager.id]: event.target.value,
                      }))
                    }
                    className="w-full rounded-2xl border border-white/10 bg-[#0d0d15] px-4 py-3 text-sm text-white outline-none transition-colors focus:border-violet-400/40"
                  >
                    <option value="None">None</option>
                    {companies.map((company) => (
                      <option key={company.id} value={company.id}>
                        {company.name}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => assign(manager.id)}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/8 disabled:opacity-40"
                >
                  <RefreshCcw className="h-4 w-4" />
                  {isBusy ? "Saving..." : "Assign"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
