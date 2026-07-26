import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, Clock3, UserCog } from "lucide-react";
import { RouteShell } from "@/features/dashboard/route-shell";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/get-current-user";
import { redirect } from "next/navigation";
import {
  CompanyOption,
  ManagerAssignmentBoard,
  ManagerCardData,
} from "./_components/manager-assignment-board";

function initialsFrom(name: string | null, email: string) {
  if (name?.trim()) {
    const parts = name.trim().split(/\s+/);
    return (parts[0][0] + (parts[1]?.[0] ?? "")).toUpperCase();
  }
  return email.slice(0, 2).toUpperCase();
}

export default async function ManagersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "org-manager") redirect("/dashboard");

  const managerRole = await prisma.role.findUnique({
    where: { name: "COMPANY_MANAGER" },
  });

  const managers = managerRole
    ? await prisma.user.findMany({
        where: {
          roleId: managerRole.id,
          organizationId: user.organization.id,
          OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }],
        },
        select: {
          id: true,
          name: true,
          email: true,
          createdAt: true,
          managedCompanies: {
            select: {
              company: { select: { id: true, name: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      })
    : [];

  const managerRows: ManagerCardData[] = managers.map((m) => ({
    id: m.id,
    name: m.name ?? "Unnamed",
    email: m.email,
    companies: m.managedCompanies.map((a) => ({
      id: a.company.id,
      name: a.company.name,
    })),
    teamSize: 0,
    joined: m.createdAt.toLocaleDateString(),
    initials: initialsFrom(m.name, m.email),
  }));

  const companies = await prisma.company.findMany({
    where: { organizationId: user.organization.id },
    select: { id: true, name: true },
  });

  const companyOptions: CompanyOption[] = companies.map((c) => ({
    id: c.id,
    name: c.name,
  }));

  const totalAssignments = managerRows.reduce((sum, m) => sum + m.companies.length, 0);
  const idleManagers = managerRows.filter((m) => m.companies.length === 0).length;

  const managerStats = [
    { label: "Registered managers", value: String(managerRows.length), icon: UserCog },
    { label: "Active assignments", value: String(totalAssignments), icon: BriefcaseBusiness },
    { label: "Idle managers", value: String(idleManagers), icon: Clock3 },
  ];

  return (
    <RouteShell
      eyebrow="Managers"
      title="Manager directory"
      description="A clean snapshot of the managers registered under this organization, who they handle, and who is ready for a new assignment."
      contentClassName="xl:col-span-2"
      actions={
        <Link
          href="/dashboard/managers/new"
          className="inline-flex items-center gap-2 rounded-full bg-[linear-gradient(135deg,#8b5cf6,#5b8cff)] px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_40px_rgba(110,90,255,0.28)] transition-transform hover:-translate-y-0.5"
        >
          add manager
          <ArrowRight className="h-4 w-4" />
        </Link>
      }
    >
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3 xl:gap-5">
        {managerStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-[26px] border border-white/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] p-5 shadow-[0_18px_40px_rgba(0,0,0,0.18)]"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-white/55">{stat.label}</p>
                <Icon className="h-4 w-4 text-white/30" />
              </div>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-white">
                {stat.value}
              </p>
            </div>
          );
        })}
      </section>

      <div className="mt-5">
        <ManagerAssignmentBoard managers={managerRows} companies={companyOptions} />
      </div>
    </RouteShell>
  );
}