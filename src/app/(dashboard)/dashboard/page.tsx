import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/get-current-user";
import { OrgManagerHome } from "@/features/dashboard/orgManagerHome";

export default async function DashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  // npx next dev -p 8080

  return <div>{renderDashboardForRole(user)}</div>;
}

function renderDashboardForRole(
  user: NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>,
) {
  switch (user.role) {
    case "platform-admin":
      return <Placeholder label="Platform Admin dashboard" />;

    case "org-manager":
      return <OrgManagerHome user={user} />;

    case "company-manager":
      return <Placeholder label="Company Manager dashboard" />;

    case "employee":
      return <Placeholder label="Employee dashboard" />;

    default:
      return <Placeholder label="No dashboard available for your role." />;
  }
}

function Placeholder({ label }: { label: string }) {
  return (
    <div className="rounded-[28px] border border-white/10 bg-white/5 p-10 text-center text-sm text-white/60 shadow-[0_24px_80px_rgba(0,0,0,0.35)] backdrop-blur-xl">
      {label}
    </div>
  );
}
