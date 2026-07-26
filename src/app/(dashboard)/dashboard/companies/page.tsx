import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/get-current-user";
import CompaniesTable from "@/features/dashboard/companies/CompaniesTable";

export default async function CompaniesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "org-manager") redirect("/dashboard");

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

  const companyRows = companies.map((c) => {
    const managerNames = c.managerAssignments.map(
      (a) => a.user.name ?? a.user.email,
    );

    return {
      id: c.id,
      name: c.name,
      manager:
        managerNames.length === 0
          ? "Unassigned"
          : managerNames.length === 1
            ? managerNames[0]
            : `${managerNames[0]} +${managerNames.length - 1}`,
      employees: c.users.length,
      calls: c.calls.length,
    };
  });

  // total unique managers assigned across all companies
  const uniqueManagerIds = new Set(
    companies.flatMap((c) => c.managerAssignments.map((a) => a.user.id)),
  );

  return (
    <CompaniesTable
      initialCompanyRows={companyRows}
      totalManagers={uniqueManagerIds.size}
    />
  );
}