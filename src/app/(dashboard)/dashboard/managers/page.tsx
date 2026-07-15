
import Link from "next/link";
import {
  ArrowRight,
  BriefcaseBusiness,
  Clock3,
  UserCog,
} from "lucide-react";
import { RouteShell } from "@/features/dashboard/route-shell";
import {
  CompanyOption,
  ManagerAssignmentBoard,
  ManagerCardData,
} from "./_components/manager-assignment-board";

const managerStats = [
  { label: "Registered managers", value: "12", icon: UserCog },
  { label: "Active assignments", value: "9", icon: BriefcaseBusiness },
  { label: "Idle managers", value: "3", icon: Clock3 },
];

const managerRows: ManagerCardData[] = [
  {
    id: "m-1",
    name: "Priya Sharma",
    email: "priya@avirexon.com",
    company: "Northwind Sales",
    teamSize: 12,
    joined: "2 weeks ago",
    initials: "PS",
  },
  {
    id: "m-2",
    name: "Rohit Kumar",
    email: "rohit@avirexon.com",
    company: "Acme Retail",
    teamSize: 8,
    joined: "1 month ago",
    initials: "RK",
  },
  {
    id: "m-3",
    name: "Ananya Iyer",
    email: "ananya@avirexon.com",
    company: "Unassigned",
    teamSize: 0,
    joined: "5 days ago",
    initials: "AI",
  },
  {
    id: "m-4",
    name: "Vikram Mehta",
    email: "vikram@avirexon.com",
    company: "Beacon Support",
    teamSize: 5,
    joined: "Today",
    initials: "VM",
  },
];

const companyOptions: CompanyOption[] = [
  { id: "c-1", name: "Northwind Sales" },
  { id: "c-2", name: "Acme Retail" },
  { id: "c-3", name: "Beacon Support" },
  { id: "c-4", name: "Summit Logistics" },
  { id: "c-5", name: "Clearline Services" },
];

export default function ManagersPage() {
  return (
    <RouteShell
      eyebrow="Managers"
      title="Manager directory"
      description="A clean snapshot of the managers registered under this organization, who they handle, and who is ready for a new assignment."
      contentClassName="xl:col-span-2"
      actions={
        <Link
          href="/dashboard/managers/new"
          className="inline-flex items-center gap-2 rounded-full bg-[linear-gradient(135deg,#8b5cf6,#5b8cff)] px-5 py-3 text-sm font-semibold text-white shadow-[0_18px_40px_rgba(110,90,255,0.28)] transition-transform hover:-translate-y-0.5"
        >
          add manager
          <ArrowRight className="h-4 w-4" />
        </Link>
      }
    >
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3 xl:gap-5">
        {managerStats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-[26px] border border-white/8 bg-[linear-gradient(180deg,rgba(255,255,255,0.06),rgba(255,255,255,0.03))] p-5 shadow-[0_18px_40px_rgba(0,0,0,0.18)]"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-white/55">{stat.label}</p>
                <Icon className="h-4 w-4 text-white/30" />
              </div>
              <p className="mt-2 text-3xl font-semibold tracking-tight text-white">
                {stat.value}
              </p>
            </div>
          );
        })}
      </section>

      <div className="mt-5">
        <ManagerAssignmentBoard managers={managerRows} companies={companyOptions} />
      </div>
    </RouteShell>
  );
}
