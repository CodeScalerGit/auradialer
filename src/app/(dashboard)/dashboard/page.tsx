import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/get-current-user";
import { OrgManagerHome } from "@/features/dashboard/orgManagerHome";
import { CompanyManagerHome } from "@/features/dashboard/companyManagerHome";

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
        include: { users: true, calls: true },
        orderBy: { createdAt: "desc" },
      });

      const recentCompanies = companies.slice(0, 5).map((c) => ({
        id: c.id,
        name: c.name,
        manager: null,
        employees: c.users.length,
        createdAgo: timeAgo(c.createdAt),
        hasManager: false,
      }));

      const unassignedCompanies = companies.map((c) => ({
        id: c.id,
        name: c.name,
        createdAgo: timeAgo(c.createdAt),
      }));

      const totalEmployees = companies.reduce((sum, c) => sum + c.users.length, 0);
      const totalCalls = companies.reduce((sum, c) => sum + c.calls.length, 0);

      return (
        <OrgManagerHome
          user={user}
          companiesCount={companies.length}
          totalEmployees={totalEmployees}
          totalCalls={totalCalls}
          recentCompanies={recentCompanies}
          unassignedCompanies={unassignedCompanies}
        />
      );
    }

    case "company-manager": {
      if (!user.company) {
        return <Placeholder label="No company assigned yet." />;
      }

      const employees = await prisma.user.findMany({
        where: {
          role: { name: "EMPLOYEE" },
          companyId: user.company.id,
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
          companyName={user.company.name}
          employeesCount={employees.length}
          recentEmployees={recentEmployees}
        />
      );
    }

    case "employee":
      return <Placeholder label="Employee dashboard" />;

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