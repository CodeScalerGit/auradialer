import { RouteShell } from "@/features/dashboard/route-shell";



export default function NewManagerPage() {
  return (
    <RouteShell
      eyebrow="Managers"
      title="Add manager"
      description="Create a new manager profile with only the core details needed for now."
    >
      <section className="rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] p-5 shadow-[0_18px_40px_rgba(0,0,0,0.18)]">
        <div className="grid grid-cols-1 gap-4">
          <Field label="Name" placeholder="Enter manager name" />
          <Field label="Email" placeholder="Enter manager email" />
          <div className="space-y-2">
            <span className="block text-xs uppercase tracking-[0.22em] text-white/35">
              Role : company manager
            </span>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            className="inline-flex items-center gap-2 rounded-full bg-[linear-gradient(135deg,#8b5cf6,#5b8cff)] px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_40px_rgba(110,90,255,0.28)] transition-transform hover:-translate-y-0.5"
          >
            Save manager
          </button>
        </div>
      </section>
    </RouteShell>
  );
}

function Field({
  label,
  placeholder,
}: {
  label: string;
  placeholder: string;
}) {
  return (
    <label className="space-y-2">
      <span className="block text-xs uppercase tracking-[0.22em] text-white/35">
        {label}
      </span>
      <input
        type={label === "Email" ? "email" : "text"}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-white/8 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-white/35 focus:border-violet-400/40"
      />
    </label>
  );
}
