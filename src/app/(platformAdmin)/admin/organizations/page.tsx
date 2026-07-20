// there will be shown all the org registered by our admin !! 

import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Building2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/get-current-user";

function initials(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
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

export default async function OrganizationsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user.role !== "platform-admin") redirect("/dashboard");

  const organizations = await prisma.organization.findMany({
    include: {
      users: {
        where: { role: { name: "ORG_MANAGER" } },
        select: { name: true, email: true },
      },
      companies: { select: { id: true } },
    },
    orderBy: { name: "asc" },
  });

  return (
    <div className="space-y-8 pb-10">
      <section className="relative overflow-hidden rounded-[32px] border border-white/10 bg-[linear-gradient(180deg,rgba(19,19,27,0.96),rgba(12,12,18,0.9))] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-8">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(124,96,255,0.2),transparent_26%),radial-gradient(circle_at_20%_0%,rgba(66,133,255,0.12),transparent_28%)]" />
        <div className="relative space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.22em] text-white/50">
            <Building2 className="h-3.5 w-3.5" />
            Organizations
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            All organizations
          </h1>
          <p className="max-w-2xl text-sm leading-6 text-white/55 sm:text-base">
            Every organization registered on the platform, listed alphabetically.
          </p>
        </div>
      </section>

      <section className="overflow-hidden rounded-[28px] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))]">
        <div className="grid grid-cols-[1.6fr_1fr_0.8fr_auto] gap-4 border-b border-white/8 px-5 py-4 text-[11px] uppercase tracking-[0.22em] text-white/35">
          <span>Organization</span>
          <span>Manager</span>
          <span>Companies</span>
          <span>Details</span>
        </div>

        {organizations.length === 0 ? (
          <p className="px-5 py-6 text-sm text-white/40">No organizations yet.</p>
        ) : (
          organizations.map((org, index) => {
            const manager = org.users[0]?.name || org.users[0]?.email || "Unassigned";
            return (
              <div
                key={org.id}
                className={`grid grid-cols-1 gap-4 px-5 py-4 sm:grid-cols-[1.6fr_1fr_0.8fr_auto] sm:items-center ${
                  index > 0 ? "border-t border-white/8" : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,rgba(91,140,255,0.22),rgba(139,92,246,0.22))] text-sm font-semibold text-white">
                    {initials(org.name)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{org.name}</p>
                    <p className="text-xs text-white/40">Created {timeAgo(org.createdAt)}</p>
                  </div>
                </div>
                <p className="text-sm text-white/70">{manager}</p>
                <p className="text-sm text-white/70">{org.companies.length}</p>
                <Link
                  href={`/admin/organizations/${org.id}`}
                  className="inline-flex items-center gap-2 self-start rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-white/80 transition-colors hover:bg-white/8"
                >
                  View
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            );
          })
        )}
      </section>
    </div>
  );
}