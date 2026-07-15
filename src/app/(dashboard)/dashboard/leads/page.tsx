import Link from "next/link";
import { ArrowRight, Funnel, PhoneCall, ShieldCheck, Users2 } from "lucide-react";
import { RouteShell } from "@/features/dashboard/route-shell";

const leadStats = [
  { label: "Total leads", value: "96", icon: Funnel },
  { label: "Qualified", value: "38", icon: ShieldCheck },
  { label: "Active today", value: "24", icon: PhoneCall },
  { label: "Assigned", value: "72", icon: Users2 },
];

const leadRows = [
  { name: "Priya S.", status: "On call", source: "Inbound", owner: "Northwind Sales" },
  { name: "Diego R.", status: "Follow-up", source: "Outbound", owner: "Acme Retail" },
  { name: "Rohan K.", status: "Waiting", source: "Inbound", owner: "Beacon Support" },
];

export default function LeadsPage() {
  return (
    <RouteShell
      eyebrow="Leads"
      title="Lead pipeline"
      description="Keep the queue visual, fast, and role-aware so the right team can move the right leads."
      actions={
        <Link
          href="/dashboard/leads/new"
          className="inline-flex items-center gap-2 rounded-full bg-[linear-gradient(135deg,#8b5cf6,#5b8cff)] px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_40px_rgba(110,90,255,0.28)] transition-transform hover:-translate-y-0.5"
        >
          Add lead
          <ArrowRight className="h-4 w-4" />
        </Link>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {leadStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="rounded-[26px] border border-white/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-white/55">{stat.label}</p>
                <Icon className="h-4 w-4 text-white/30" />
              </div>
              <p className="mt-2 text-3xl font-semibold text-white">{stat.value}</p>
            </div>
          );
        })}
      </div>

      <section className="rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">Lead status</h2>
            <p className="mt-1 text-sm text-white/45">A compact view of the current queue.</p>
          </div>
        </div>

        <div className="space-y-3">
          {leadRows.map((lead) => (
            <div key={lead.name} className="flex items-center justify-between rounded-2xl border border-white/8 bg-white/5 px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-white">{lead.name}</p>
                <p className="text-xs text-white/40">{lead.source} - {lead.owner}</p>
              </div>
              <p className="text-sm font-medium text-white/75">{lead.status}</p>
            </div>
          ))}
        </div>
      </section>
    </RouteShell>
  );
}
