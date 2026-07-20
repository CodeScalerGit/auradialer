import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Building2, Briefcase, Users2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/get-current-user";

function initials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function timeAgo(date: Date) {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  return `${days} days ago`;
}

export default async function OrganizationDetailPage({
  params,
}: {
  params: Promise<{ organizationId: string }>;
}) {
    const { organizationId } = await params;
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "platform-admin") redirect("/dashboard");

   const organization = await prisma.organization.findUnique({
  where: { id: organizationId },
  include: {
    users: {
      where: { role: { name: "ORG_MANAGER" } },
      select: { name: true, email: true },
    },
    companies: {
      include: { users: true },
      // once Company.managerId exists, add:
      // include: { users: true, manager: { select: { name: true, email: true } } }
      orderBy: { name: "asc" },
    },
  },
});

  if (!organization) notFound();

  const manager = organization.users[0];
  const totalEmployees = organization.companies.reduce(
    (sum, c) => sum + c.users.length,
    0
  );

  const stats = [
    { label: "Companies", value: organization.companies.length, icon: Briefcase },
    { label: "Employees", value: totalEmployees, icon: Users2 },
  ];

  return (
    <div className="space-y-8 pb-10">
      <Link
        href="/admin/organizations"
        className="inline-flex items-center gap-2 text-sm text-white/50 transition-colors hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to organizations
      </Link>

      <section className="relative overflow-hidden rounded-[32px] border border-white/10 bg-[linear-gradient(180deg,rgba(19,19,27,0.96),rgba(12,12,18,0.9))] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-8">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(124,96,255,0.2),transparent_26%),radial-gradient(circle_at_20%_0%,rgba(66,133,255,0.12),transparent_28%)]" />
        <div className="relative flex items-start gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,rgba(91,140,255,0.22),rgba(139,92,246,0.22))] text-lg font-semibold text-white">
            {initials(organization.name)}
          </div>
          <div className="space-y-1">
            <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              {organization.name}
            </h1>
            <p className="text-sm text-white/50">
              Created {timeAgo(organization.createdAt)}
            </p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-[26px] border border-white/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] p-5">
          <p className="text-sm font-medium text-white/55">Org Manager</p>
          <p className="mt-2 text-lg font-semibold text-white">
            {manager?.name || manager?.email || "Unassigned"}
          </p>
          {manager?.email && manager?.name && (
            <p className="mt-1 text-xs text-white/40">{manager.email}</p>
          )}
        </div>
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-[26px] border border-white/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-white/55">{s.label}</p>
              <s.icon className="h-4 w-4 text-white/30" />
            </div>
            <p className="mt-2 text-3xl font-semibold tracking-tight text-white">
              {s.value.toLocaleString()}
            </p>
          </div>
        ))}
      </section>

      <section>
        <p className="mb-3 text-[11px] uppercase tracking-[0.28em] text-white/35">
          Companies under this organization
        </p>
        <div className="overflow-hidden rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))]">
         <div className="grid grid-cols-[1.6fr_1fr_1fr] gap-4 border-b border-white/8 px-5 py-4 text-[11px] uppercase tracking-[0.22em] text-white/35">
  <span>Company</span>
  <span>Manager</span>
  <span>Employees</span>
</div>

{organization.companies.length === 0 ? (
  <p className="px-5 py-6 text-sm text-white/40">No companies yet.</p>
) : (
  organization.companies.map((company, index) => (
    <div
      key={company.id}
      className={`grid grid-cols-1 gap-4 px-5 py-4 sm:grid-cols-[1.6fr_1fr_1fr] sm:items-center ${
        index > 0 ? "border-t border-white/8" : ""
      }`}
    >
      <p className="text-sm font-semibold text-white">{company.name}</p>
      <p className="text-sm text-white/70">Unassigned</p>
      <p className="text-sm text-white/70">{company.users.length}</p>
    </div>
  ))
)}
        </div>
      </section>
    </div>
  );
}