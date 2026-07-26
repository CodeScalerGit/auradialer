"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { toast } from "sonner";
import { RouteShell } from "@/features/dashboard/route-shell";

interface Company {
  id: string;
  name: string;
}

export default function RegisterEmployeeForm({
  companies,
}: {
  companies: Company[];
}) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [companyId, setCompanyId] = useState(
    companies.length === 1 ? companies[0].id : "",
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    setError(null);

    if (!name.trim() || !email.trim()) {
      setError("Name and email are required");
      return;
    }
    if (!companyId) {
      setError("Please select a company");
      return;
    }

    setLoading(true);

    try {
      await axios.post("/api/users", {
        name,
        email,
        role: "EMPLOYEE",
        companyId,
      });

      toast.success("Employee added successfully");
      router.push("/dashboard/employee");
      router.refresh();
    } catch (err: any) {
      const message = err.response?.data?.error || "Employee create nahi hui";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <RouteShell
      eyebrow="Employees"
      title="Add employee"
      description="Register a new employee under your company."
    >
      <section className="rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] p-5 shadow-[0_18px_40px_rgba(0,0,0,0.18)]">
        <div className="grid grid-cols-1 gap-4">
          <label className="space-y-2">
            <span className="block text-xs uppercase tracking-[0.22em] text-white/35">
              Name
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter employee name"
              className="w-full rounded-2xl border border-white/8 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-white/35 focus:border-violet-400/40"
            />
          </label>

          <label className="space-y-2">
            <span className="block text-xs uppercase tracking-[0.22em] text-white/35">
              Email
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter employee email"
              className="w-full rounded-2xl border border-white/8 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-white/35 focus:border-violet-400/40"
            />
          </label>

          {companies.length > 1 && (
            <label className="space-y-2">
              <span className="block text-xs uppercase tracking-[0.22em] text-white/35">
                Company
              </span>
              <select
                value={companyId}
                onChange={(e) => setCompanyId(e.target.value)}
                className="w-full rounded-2xl border border-white/8 bg-[#0d0d15] px-4 py-3 text-sm text-white outline-none focus:border-violet-400/40"
              >
                <option value="">Select a company</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
          )}

          {companies.length === 1 && (
            <div className="space-y-2">
              <span className="block text-xs uppercase tracking-[0.22em] text-white/35">
                Company : {companies[0].name}
              </span>
            </div>
          )}

          <div className="space-y-2">
            <span className="block text-xs uppercase tracking-[0.22em] text-white/35">
              Role : employee
            </span>
          </div>
        </div>

        {error && <p className="mt-4 text-sm text-red-400">{error}</p>}

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={handleSave}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-full bg-[linear-gradient(135deg,#8b5cf6,#5b8cff)] px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_40px_rgba(110,90,255,0.28)] transition-transform hover:-translate-y-0.5 disabled:opacity-50"
          >
            {loading ? "Saving..." : "Save employee"}
          </button>
        </div>
      </section>
    </RouteShell>
  );
}