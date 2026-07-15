import { ArrowRight, UserCog, Users2 } from "lucide-react";
import { RouteShell } from "@/features/dashboard/route-shell";

export default function AssignManagerPage() {
  return (
    <RouteShell
      eyebrow="Companies"
      title="Assign manager"
      description="Pick the right manager for this company and keep ownership clean."
      actions={
        <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.22em] text-white/50">
          Company routing
        </div>
      }
      aside={
        <div className="rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.07),rgba(255,255,255,0.03))] p-5">
          <h2 className="text-lg font-semibold text-white">Why this matters</h2>
          <div className="mt-4 space-y-3 text-sm text-white/65">
            <p className="flex items-center gap-2"><UserCog className="h-4 w-4 text-violet-300" /> Managers own follow-up and reporting.</p>
            <p className="flex items-center gap-2"><Users2 className="h-4 w-4 text-sky-300" /> Teams stay visible to the right people.</p>
            <p className="flex items-center gap-2"><ArrowRight className="h-4 w-4 text-emerald-300" /> Assign once, then keep the workflow moving.</p>
          </div>
        </div>
      }
    >
      <section className="rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Company" placeholder="Company already selected" />
          <Field label="Manager" placeholder="Choose a manager" />
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Effective from" placeholder="Today" />
          <Field label="Priority" placeholder="Normal / High" />
        </div>
        <div className="mt-5 flex justify-end">
          <button className="inline-flex items-center gap-2 rounded-full bg-[linear-gradient(135deg,#8b5cf6,#5b8cff)] px-5 py-3 text-sm font-semibold text-white">
            Assign manager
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
