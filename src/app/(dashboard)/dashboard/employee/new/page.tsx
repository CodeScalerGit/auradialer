import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/get-current-user";
import RegisterEmployeeForm from "./RegisterEmployeeForm";

export default async function NewEmployeePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "company-manager") redirect("/dashboard");
  if (!user.company) redirect("/dashboard");

  return <RegisterEmployeeForm />;
}