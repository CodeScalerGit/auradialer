import { redirect } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  Clock3,
  UserCog,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/get-current-user";
import { RouteShell } from "@/features/dashboard/route-shell";
import {
  CompanyOption,
  ManagerAssignmentBoard,
  ManagerCardData,
} from "./_components/manager-assignment-board";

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

export default async function ManagersPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "org-manager") redirect("/dashboard");

  const managers = await prisma.user.findMany({
    where: {
      role: { name: "COMPANY_MANAGER" },
      organizationId: user.organization.id,
    },
    include: {
      managedCompanyAssignments: {
        include: {
          company: {
            select: { id: true, name: true, users: true },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const companies = await prisma.company.findMany({
    where: { organizationId: user.organization.id },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  const managerRows: ManagerCardData[] = managers.map((manager) => {
    const assignedCompanies = manager.managedCompanyAssignments.map(
      (a) => a.company.name
    );
    const teamSize = manager.managedCompanyAssignments.reduce(
      (sum, a) => sum + a.company.users.length,
      0
    );

    return {
      id: manager.id,
      name: manager.name || manager.email,
      email: manager.email,
      company: assignedCompanies.length > 0 ? assignedCompanies.join(", ") : "Unassigned",
      teamSize,
      joined: timeAgo(manager.createdAt),
      initials: initials(manager.name || manager.email),
    };
  });

  const companyOptions: CompanyOption[] = companies.map((c) => ({
    id: c.id,
    name: c.name,
  }));

  const activeAssignments = managerRows.filter((m) => m.company !== "Unassigned").length;
  const idleManagers = managerRows.length - activeAssignments;

  const managerStats = [
    { label: "Registered managers", value: String(managerRows.length), icon: UserCog },
    { label: "Active assignments", value: String(activeAssignments), icon: BriefcaseBusiness },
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