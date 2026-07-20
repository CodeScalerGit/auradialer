import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/get-current-user";
import { PlatformAdminHome } from "@/features/platform-admin/platformAdminHome";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "platform-admin") redirect("/dashboard");

  const organizations = await prisma.organization.findMany({
    include: {
      users: {
        where: { role: { name: "ORG_MANAGER" } },
        select: { id: true, name: true, email: true },
      },
      companies: { select: { id: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const totalOrgManagers = await prisma.user.count({
    where: { role: { name: "ORG_MANAGER" } },
  });

  const totalCompanies = await prisma.company.count();

  const totalEmployees = await prisma.user.count({
    where: { role: { name: "EMPLOYEE" } },
  });

  const orgsWithoutCompanies = organizations.filter(
    (org) => org.companies.length === 0
  ).length;

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const newThisWeek = organizations.filter(
    (org) => org.createdAt >= sevenDaysAgo
  ).length;

  const recentOrganizations = organizations.slice(0, 8).map((org) => ({
    id: org.id,
    name: org.name,
    manager: org.users[0]?.name || org.users[0]?.email || "Unassigned",
    companiesCount: org.companies.length,
    createdAgo: timeAgo(org.createdAt),
  }));

  return (
    <PlatformAdminHome
      user={user}
      organizationsCount={organizations.length}
      orgManagersCount={totalOrgManagers}
      companiesCount={totalCompanies}
      employeesCount={totalEmployees}
      orgsWithoutCompanies={orgsWithoutCompanies}
      newThisWeek={newThisWeek}
      recentOrganizations={recentOrganizations}
    />
  );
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