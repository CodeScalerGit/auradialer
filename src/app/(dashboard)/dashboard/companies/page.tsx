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
    },
    orderBy: { createdAt: "desc" },
  });

  const companyRows = companies.map((c) => ({
    id: c.id,
    name: c.name,
    manager: "Unassigned", // managerId field schema mein abhi nahi hai
    employees: c.users.length,
    calls: c.calls.length,
  }));

  return <CompaniesTable initialCompanyRows={companyRows} />;
}