"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Building2, BriefcaseBusiness, Trash2, Users2 } from "lucide-react";
import { RouteShell } from "@/features/dashboard/route-shell";

interface CompanyRow {
  id: string;
  name: string;
  manager: string;
  employees: number;
  calls: number;
}

export default function CompaniesTable({
  initialCompanyRows,
    totalManagers,
}: {
  initialCompanyRows: CompanyRow[];
  totalManagers: number;
}) {
  const router = useRouter();
  const [companyRows, setCompanyRows] = useState(initialCompanyRows);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const companyStats = [
    { label: "Companies", value: String(companyRows.length), icon: Building2 },
    { label: "Managers", value: String(totalManagers), icon: BriefcaseBusiness },
    {
      label: "Employees",
      value: String(companyRows.reduce((sum, c) => sum + c.employees, 0)),
      icon: Users2,
    },
  ];

  async function handleDeleteCompany(companyId: string, companyName: string) {
    const confirmed = window.confirm(
      `Delete ${companyName}? This will remove the company and its related data.`,
    );

    if (!confirmed) return;

    setDeletingId(companyId);

    try {
      const response = await fetch(`/api/company/${companyId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error || "Unable to delete company");
      }

      setCompanyRows((current) =>
        current.filter((company) => company.id !== companyId),
      );
      router.refresh();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to delete company";
      window.alert(message);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <RouteShell
      eyebrow="Companies"
      title="Company directory"
      description="Track all companies under this organization, their manager assignments, and active call volume."
      contentClassName="xl:col-span-2"
      actions={
        <Link
          href="/dashboard/companies/new"
          className="inline-flex items-center gap-2 rounded-full bg-[linear-gradient(135deg,#8b5cf6,#5b8cff)] px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_40px_rgba(110,90,255,0.28)] transition-transform hover:-translate-y-0.5"
        >
          Add company
          <ArrowRight className="h-4 w-4" />
        </Link>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 xl:gap-5">
        {companyStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-[26px] border border-white/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-white/55">{stat.label}</p>
                <Icon className="h-4 w-4 text-white/30" />
              </div>
              <p className="mt-2 text-3xl font-semibold text-white">{stat.value}</p>
            </div>
          );
        })}
      </div>

      <section className="mt-4 rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] p-5 sm:mt-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">Current companies</h2>
            <p className="mt-1 text-sm text-white/45">
              A clean snapshot of activity and ownership.
            </p>
          </div>
        </div>

        <div className="overflow-hidden rounded-[24px] border border-white/8">
          <div className="grid grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,0.9fr)_auto] gap-6 border-b border-white/8 px-6 py-4 text-[11px] uppercase tracking-[0.22em] text-white/35">
            <span>Company</span>
            <span>Manager</span>
            <span>Agents</span>
            <span>Calls (mo)</span>
            <span>Delete</span>
          </div>
          {companyRows.map((company, index) => (
            <div
              key={company.id}
              className={`grid grid-cols-1 gap-4 px-6 py-5 sm:grid-cols-[minmax(0,2.1fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,0.9fr)_auto] sm:items-center ${
                index > 0 ? "border-t border-white/8" : ""
              }`}
            >
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">{company.name}</p>
                <p className="mt-1 text-xs text-white/40">
                  Registered under this organization
                </p>
              </div>
              <p className="text-sm text-white/70">{company.manager}</p>
              <p className="text-sm text-white/70">{company.employees} agents</p>
              <p className="text-sm text-white/70">{company.calls} calls</p>
              <button
                type="button"
                onClick={() => handleDeleteCompany(company.id, company.name)}
                disabled={deletingId === company.id}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300 transition-colors hover:bg-rose-500/15 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Trash2 className="h-4 w-4" />
                {deletingId === company.id ? "Deleting..." : "Delete"}
              </button>
            </div>
          ))}
        </div>
      </section>
    </RouteShell>
  );
}