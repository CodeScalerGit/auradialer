import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/get-current-user";
import RegisterEmployeeForm from "./RegisterEmployeeForm";

export default async function NewEmployeePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "company-manager") redirect("/dashboard");

  const assignments = await prisma.companyManagerAssignment.findMany({
    where: { userId: user.id },
    include: { company: { select: { id: true, name: true } } },
  });

  if (assignments.length === 0) redirect("/dashboard");

  const companies = assignments.map((a) => ({
    id: a.company.id,
    name: a.company.name,
  }));

  return <RegisterEmployeeForm companies={companies} />;
}