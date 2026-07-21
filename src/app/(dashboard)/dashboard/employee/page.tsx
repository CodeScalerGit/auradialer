import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/get-current-user";
import EmployeesTable from "./employee-row";

export default async function EmployeesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "company-manager") redirect("/dashboard");
  if (!user.company) redirect("/dashboard");

  const employees = await prisma.user.findMany({
    where: {
      role: { name: "EMPLOYEE" },
      companyId: user.company.id,
    },
    orderBy: { createdAt: "desc" },
  });

  const employeeRows = employees.map((e) => ({
    id: e.id,
    name: e.name,
    email: e.email,
  }));

  return (
    <EmployeesTable
      companyName={user.company.name}
      initialEmployees={employeeRows}
    />
  );
}