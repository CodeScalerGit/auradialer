// src/app/(platformAdmin)/admin/layout.tsx
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/get-current-user";
import { getNavForRole } from "@/lib/nav-config";
import { Sidebar } from "@/components/sidebar";

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (user.role !== "platform-admin") {
    redirect("/dashboard");
  }

  const navItems = getNavForRole(user.role);

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#07070d] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(120,94,255,0.28),_transparent_28%),radial-gradient(circle_at_75%_20%,_rgba(72,133,255,0.18),_transparent_24%),linear-gradient(180deg,_#090912_0%,_#06070b_100%)]" />
      <div className="pointer-events-none absolute left-0 top-0 h-72 w-72 rounded-full bg-indigo-500/12 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-24 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />

      <div className="relative mx-auto min-h-screen w-full max-w-[1600px]">
        <Sidebar
          items={navItems}
          userName={user.name}
          userEmail={user.email}
          orgName={null}
        />
        <main className="min-w-0 px-4 py-4 sm:px-6 md:ml-[290px] md:w-[calc(100vw-290px)] md:px-8 lg:py-6">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}