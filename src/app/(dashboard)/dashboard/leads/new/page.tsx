import { ArrowRight, PhoneCall, Users2 } from "lucide-react";
import { RouteShell } from "@/features/dashboard/route-shell";

export default function NewLeadPage() {
  return (
    <RouteShell
      eyebrow="Leads"
      title="Create lead"
      description="Capture a new lead cleanly so it can be routed to the right team without friction."
      actions={
        <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.22em] text-white/50">
          Quick capture
        </div>
      }
      aside={
        <div className="rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.07),rgba(255,255,255,0.03))] p-5">
          <h2 className="text-lg font-semibold text-white">Routing hints</h2>
          <div className="mt-4 space-y-3 text-sm text-white/65">
            <p className="flex items-center gap-2"><Users2 className="h-4 w-4 text-violet-300" /> Assign the right owner immediately.</p>
            <p className="flex items-center gap-2"><PhoneCall className="h-4 w-4 text-sky-300" /> Confirm call status and contact details.</p>
            <p className="flex items-center gap-2"><ArrowRight className="h-4 w-4 text-emerald-300" /> Keep the queue moving with one CTA.</p>
          </div>
        </div>
      }
    >
      <section className="rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Lead name" placeholder="e.g. Rohan Kumar" />
          <Field label="Phone number" placeholder="+91 98xx xx xx xx" />
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Company" placeholder="Select company" />
          <Field label="Status" placeholder="New / Follow-up / Qualified" />
        </div>
        <div className="mt-5 flex justify-end">
          <button className="inline-flex items-center gap-2 rounded-full bg-[linear-gradient(135deg,#8b5cf6,#5b8cff)] px-5 py-3 text-sm font-semibold text-white">
            Save lead
          </button>
        </div>
      </section>
    </RouteShell>
  );
}

function Field({ label, placeholder }: { label: string; placeholder: string }) {
  return (
    <label className="space-y-2">
      <span className="block text-xs uppercase tracking-[0.22em] text-white/35">{label}</span>
      <div className="rounded-2xl border border-white/8 bg-white/5 px-4 py-3 text-sm text-white/35">{placeholder}</div>
    </label>
  );
}
