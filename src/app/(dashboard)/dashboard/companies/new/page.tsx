"use client";

import axios from "axios"; // sahi hai!! 
// ... upar wale imports ke saath
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Building2, Users2 } from "lucide-react";
import { RouteShell } from "@/features/dashboard/route-shell";

export default function NewCompanyPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    setError(null);

    if (!name.trim()) {
      setError("Company name is required");
      return;
    }

    setLoading(true);

      try {
    await axios.post("/api/company", { name });
    router.push("/dashboard/companies");
    router.refresh();
  } catch (err: any) {
    setError(err.response?.data?.error || "Company create nahi hui");
  } finally {
    setLoading(false);
  }

  
  }

  return (
    <RouteShell
      eyebrow="Companies"
      title="Create company"
      description="Prepare a new company workspace with a clean name, manager assignment, and working team."
      actions={
        <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.22em] text-white/50">
          Draft mode
        </div>
      }
      aside={
        <div className="rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.07),rgba(255,255,255,0.03))] p-5">
          <h2 className="text-lg font-semibold text-white">Before you save</h2>
          <div className="mt-4 space-y-3 text-sm text-white/65">
            <p className="flex items-center gap-2"><Building2 className="h-4 w-4 text-violet-300" /> Company name should be short and searchable.</p>
            <p className="flex items-center gap-2"><Users2 className="h-4 w-4 text-sky-300" /> Assign a manager before activation.</p>
            <p className="flex items-center gap-2"><ArrowRight className="h-4 w-4 text-emerald-300" /> Keep the company ready for leads and calls.</p>
          </div>
        </div>
      }
    >
      <section className="rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] p-5">
        <div className="grid grid-cols-1 gap-4">
          <Field
            label="Company name"
            placeholder="e.g. Northwind Sales"
            value={name}
            onChange={setName}
          />
        </div>

        {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

        <div className="mt-5 flex justify-end">
          <button
            onClick={handleSave}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-full bg-[linear-gradient(135deg,#8b5cf6,#5b8cff)] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            {loading ? "Saving..." : "Save company"}
          </button>
        </div>
      </section>
    </RouteShell>
  );
}

function Field({
  label,
  placeholder,
  value,
  onChange,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <label className="w-full space-y-2">
      <span className="block text-xs uppercase tracking-[0.22em] text-white/35">{label}</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-white/8 bg-white/5 px-4 py-3 text-sm text-white outline-none focus:border-violet-400 placeholder:text-white/35"
      />
    </label>
  );
}