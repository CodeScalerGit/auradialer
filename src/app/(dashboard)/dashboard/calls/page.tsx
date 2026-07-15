import Link from "next/link";
import { ArrowRight, PhoneCall, ShieldCheck, TimerReset, Users2 } from "lucide-react";
import { RouteShell } from "@/features/dashboard/route-shell";

const callMetrics = [
  { label: "Live calls", value: "46", icon: PhoneCall },
  { label: "Connected", value: "31", icon: ShieldCheck },
  { label: "Avg talk time", value: "02:14", icon: TimerReset },
  { label: "Agents active", value: "15", icon: Users2 },
];

const liveCalls = [
  { id: "1", agent: "A1", lead: "Priya S.", status: "On call", time: "02:14" },
  { id: "2", agent: "A2", lead: "Diego R.", status: "Dialing", time: "00:47" },
  { id: "3", agent: "A3", lead: "Rohan K.", status: "Nurturing", time: "01:08" },
];

export default function CallsPage() {
  return (
    <RouteShell
      eyebrow="Activity"
      title="Live calls"
      description="Monitor the current queue, agent status, and call progress in one calm, high-contrast workspace."
      actions={
        <Link
          href="/dashboard/leads/new"
          className="inline-flex items-center gap-2 rounded-full bg-[linear-gradient(135deg,#8b5cf6,#5b8cff)] px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_40px_rgba(110,90,255,0.28)] transition-transform hover:-translate-y-0.5"
        >
          Start session
          <ArrowRight className="h-4 w-4" />
        </Link>
      }
      aside={
        <div className="rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.07),rgba(255,255,255,0.03))] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.18)]">
          <h2 className="text-lg font-semibold text-white">Recent notes</h2>
          <div className="mt-5 space-y-3">
            {[
              "New lead queue imported successfully.",
              "2 calls need follow-up before 6 PM.",
              "1 manager requested reassignment review.",
            ].map((note) => (
              <div key={note} className="rounded-2xl border border-white/8 bg-white/5 px-4 py-3 text-sm text-white/65">
                {note}
              </div>
            ))}
          </div>
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {callMetrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <div
              key={metric.label}
              className="rounded-[26px] border border-white/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] p-5 shadow-[0_18px_40px_rgba(0,0,0,0.18)]"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-white/55">{metric.label}</p>
                <Icon className="h-4 w-4 text-white/30" />
              </div>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-white">
                {metric.value}
              </p>
            </div>
          );
        })}
      </div>

      <section className="rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.18)]">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">Live queue</h2>
            <p className="mt-1 text-sm text-white/45">Who is speaking right now and what the agent is doing.</p>
          </div>
          <div className="inline-flex rounded-full border border-emerald-400/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
            Live
          </div>
        </div>

        <div className="space-y-3">
          {liveCalls.map((call) => (
            <div key={call.id} className="flex items-center justify-between rounded-2xl border border-white/8 bg-white/5 px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-white">
                  Aura - {call.agent} <span className="text-white/35">-</span> {call.lead}
                </p>
                <p className="text-xs text-white/40">Call session {call.id}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-white/80">{call.status}</p>
                <p className="text-xs text-white/40">{call.time}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </RouteShell>
  );
}
