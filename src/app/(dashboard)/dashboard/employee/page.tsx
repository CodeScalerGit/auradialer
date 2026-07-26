import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/get-current-user";
import EmployeesTable from "./_components/employee-row";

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

export default async function EmployeesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "company-manager") redirect("/dashboard");

  const assignments = await prisma.companyManagerAssignment.findMany({
    where: { userId: user.id },
    include: { company: { select: { id: true, name: true } } },
  });

  if (assignments.length === 0) redirect("/dashboard");

  const companyIds = assignments.map((a) => a.company.id);
  const companyNames = assignments.map((a) => a.company.name);

  const employees = await prisma.user.findMany({
    where: {
      role: { name: "EMPLOYEE" },
      companyId: { in: companyIds },
      OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }],
    },
    include: {
      company: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const employeeRows = employees.map((e) => ({
    id: e.id,
    name: e.name,
    email: e.email,
    company: e.company?.name ?? "—",
    joinedAgo: timeAgo(e.createdAt),
  }));

  return (
    <EmployeesTable
      companyName={companyNames.join(", ")}
      initialEmployees={employeeRows}
    />
  );
}