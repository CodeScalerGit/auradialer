import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/get-current-user";
import { OrgManagerHome } from "@/features/dashboard/orgManagerHome";
import { CompanyManagerHome } from "@/features/dashboard/companyManagerHome";
import { EmployeeHome } from "@/features/dashboard/EmployeeHome";

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return <div>{await renderDashboardForRole(user)}</div>;
}

async function renderDashboardForRole(
  user: NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>,
) {
  switch (user.role) {
    case "platform-admin":
      return <Placeholder label="Platform Admin dashboard" />;

    case "org-manager": {
      const companies = await prisma.company.findMany({
        where: { organizationId: user.organization.id },
        include: {
          users: true,
          calls: true,
          managerAssignments: {
            include: {
              user: { select: { id: true, name: true, email: true } },
            },
          },
        },
        orderBy: { createdAt: "desc" },
      });

      const recentCompanies = companies.slice(0, 5).map((c) => {
        const managers = c.managerAssignments.map(
          (a) => a.user.name ?? a.user.email,
        );
        return {
          id: c.id,
          name: c.name,
          manager:
            managers.length === 0
              ? null
              : managers.length === 1
                ? managers[0]
                : `${managers[0]} +${managers.length - 1}`,
          employees: c.users.length,
          createdAgo: timeAgo(c.createdAt),
          hasManager: managers.length > 0,
        };
      });

      const unassignedCompanies = companies
        .filter((c) => c.managerAssignments.length === 0)
        .map((c) => ({
          id: c.id,
          name: c.name,
          createdAgo: timeAgo(c.createdAt),
        }));

      const totalEmployees = companies.reduce((sum, c) => sum + c.users.length, 0);
      const totalCalls = companies.reduce((sum, c) => sum + c.calls.length, 0);

      const managersAssigned = new Set(
        companies.flatMap((c) => c.managerAssignments.map((a) => a.user.id)),
      ).size;

      return (
        <OrgManagerHome
          user={user}
          companiesCount={companies.length}
          totalEmployees={totalEmployees}
          totalCalls={totalCalls}
          recentCompanies={recentCompanies}
          unassignedCompanies={unassignedCompanies}
          managersAssigned={managersAssigned}
        />
      );
    }

    case "company-manager": {
      const assignments = await prisma.companyManagerAssignment.findMany({
        where: { userId: user.id },
        include: { company: { select: { id: true, name: true } } },
      });

      if (assignments.length === 0) {
        return <Placeholder label="No company assigned yet." />;
      }

      const companyIds = assignments.map((a) => a.company.id);
      const managedCompanies = assignments.map((a) => ({
        id: a.company.id,
        name: a.company.name,
      }));

      const employees = await prisma.user.findMany({
        where: {
          role: { name: "EMPLOYEE" },
          companyId: { in: companyIds },
          OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }],
        },
        orderBy: { createdAt: "desc" },
      });

      const recentEmployees = employees.slice(0, 8).map((e) => ({
        id: e.id,
        name: e.name,
        email: e.email,
        joinedAgo: timeAgo(e.createdAt),
      }));

      return (
        <CompanyManagerHome
          user={user}
          companies={managedCompanies}
          employeesCount={employees.length}
          recentEmployees={recentEmployees}
        />
      );
    }

    case "employee": {
      const companyName = user.company?.name ?? "your company";

      const leadsCount = user.company
        ? await prisma.lead.count({
            where: { companyId: user.company.id },
          })
        : 0;

      return (
        <EmployeeHome
          user={user}
          companyName={companyName}
          leadsCount={leadsCount}
        />
      );
    }

    default:
      return <Placeholder label="No dashboard available for your role." />;
  }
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

function Placeholder({ label }: { label: string }) {
  return (
    <div className="rounded-[28px] border border-white/10 bg-white/5 p-10 text-center text-sm text-white/60 shadow-[0_24px_80px_rgba(0,0,0,0.35)] backdrop-blur-xl">
      {label}
    </div>
  );
}