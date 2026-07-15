import Link from "next/link";

const plans = [
  {
    name: "Starter",
    price: "Free",
    description: "For early teams testing the AuraDial workflow.",
    accent: "from-violet-500/25 to-blue-500/15",
    features: ["1 workspace", "Basic analytics", "Community support"],
    cta: "Start free",
  },
  {
    name: "Growth",
    price: "$49",
    description: "For teams that want steady outbound momentum.",
    accent: "from-violet-500/40 to-blue-500/20",
    features: ["Unlimited leads", "Role-based dashboards", "Priority support"],
    cta: "Start trial",
    featured: true,
  },
  {
    name: "Scale",
    price: "Custom",
    description: "For larger orgs that need deeper control and scale.",
    accent: "from-blue-500/25 to-cyan-500/15",
    features: ["Advanced routing", "Custom onboarding", "SLA support"],
    cta: "Talk to sales",
  },
];

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-[#07070d] text-white">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="text-xs uppercase tracking-[0.28em] text-white/40">Pricing</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">
            Pick the plan that matches your calling rhythm
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-white/55 sm:text-base">
            The same visual language as the homepage, but focused on choosing the right tier for your team.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {plans.map((plan) => (
            <section
              key={plan.name}
              className={`rounded-[32px] border p-6 shadow-[0_24px_80px_rgba(0,0,0,0.35)] backdrop-blur-xl ${
                plan.featured
                  ? "border-violet-400/30 bg-[linear-gradient(180deg,rgba(96,71,255,0.22),rgba(12,12,18,0.94))]"
                  : "border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.07),rgba(255,255,255,0.03))]"
              }`}
            >
              <div
                className={`mb-5 rounded-[26px] bg-gradient-to-br ${plan.accent} p-5`}
              >
                <p className="text-sm font-medium text-white/70">{plan.name}</p>
                <div className="mt-4 flex items-end gap-2">
                  <span className="text-4xl font-semibold tracking-tight text-white">
                    {plan.price}
                  </span>
                  {plan.price !== "Free" && plan.price !== "Custom" ? (
                    <span className="pb-1 text-sm text-white/45">/ month</span>
                  ) : null}
                </div>
                <p className="mt-3 text-sm leading-6 text-white/65">
                  {plan.description}
                </p>
              </div>

              <ul className="space-y-3">
                {plan.features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-center gap-3 text-sm text-white/75"
                  >
                    <span className="h-2 w-2 rounded-full bg-violet-400 shadow-[0_0_12px_rgba(139,92,246,0.7)]" />
                    {feature}
                  </li>
                ))}
              </ul>

              <Link
                href={plan.featured ? "/login" : "/login"}
                className={`mt-6 inline-flex w-full items-center justify-center rounded-full px-5 py-3 text-sm font-semibold transition-transform hover:-translate-y-0.5 ${
                  plan.featured
                    ? "bg-[linear-gradient(135deg,#8b5cf6,#5b8cff)] text-white shadow-[0_18px_40px_rgba(110,90,255,0.28)]"
                    : "border border-white/10 bg-white/5 text-white/80"
                }`}
              >
                {plan.cta}
              </Link>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
