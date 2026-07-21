import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/get-current-user";
import RegisterManagerForm from "./RegisterManagerForm";

export default async function NewManagerPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "org-manager") redirect("/dashboard");

  return <RegisterManagerForm />;
}