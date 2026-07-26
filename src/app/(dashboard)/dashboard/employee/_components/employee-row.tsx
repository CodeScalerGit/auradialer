"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";

interface Employee {
  id: string;
  name: string | null;
  email: string;
  company: string;
  joinedAgo: string;
}

export default function EmployeesTable({
  companyName,
  initialEmployees,
}: {
  companyName: string;
  initialEmployees: Employee[];
}) {
  const [employees, setEmployees] = useState(initialEmployees);

  function handleRemove(id: string) {
    // ⚠️ Local only — nothing is sent to the server, nothing is saved.
    // A refresh will reload the real list from the database, undoing this.
    setEmployees((current) => current.filter((e) => e.id !== id));
  }

  return (
    <div className="space-y-8 pb-10">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-white">Employees</h1>
          <p className="mt-1 text-sm text-white/55">Employees at {companyName}.</p>
        </div>
        <Link
          href="/dashboard/employee/new"
          className="inline-flex items-center gap-2 rounded-full bg-[linear-gradient(135deg,#8b5cf6,#5b8cff)] px-5 py-3 text-sm font-semibold text-white"
        >
          Add employee
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="overflow-hidden rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))]">
        <div className="grid grid-cols-[1.4fr_1.6fr_1fr_0.8fr_auto] gap-4 border-b border-white/8 px-5 py-4 text-[11px] uppercase tracking-[0.22em] text-white/35">
          <span>Employee</span>
          <span>Email</span>
          <span>Company</span>
          <span>Joined</span>
          <span></span>
        </div>

        {employees.length === 0 ? (
          <p className="px-5 py-6 text-sm text-white/40">No employees yet.</p>
        ) : (
          employees.map((employee, index) => (
            <div
              key={employee.id}
              className={`grid grid-cols-1 gap-4 px-5 py-4 sm:grid-cols-[1.4fr_1.6fr_1fr_0.8fr_auto] sm:items-center ${
                index > 0 ? "border-t border-white/8" : ""
              }`}
            >
              <p className="text-sm font-semibold text-white">
                {employee.name || "Unnamed"}
              </p>
              <p className="text-sm text-white/70 break-all">{employee.email}</p>
              <p className="text-sm text-white/70">{employee.company}</p>
              <p className="text-sm text-white/70">{employee.joinedAgo}</p>
              <button
                type="button"
                onClick={() => handleRemove(employee.id)}
                className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 p-2 text-white/60 hover:bg-red-500/10 hover:text-red-400"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}