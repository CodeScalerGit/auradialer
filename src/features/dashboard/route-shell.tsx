import type { ReactNode } from "react";

export function RouteShell({
  eyebrow,
  title,
  description,
  actions,
  children,
  aside,
  contentClassName = "",
}: {
  eyebrow: string;
  title: string;
  description: string;
  actions?: ReactNode;
  children: ReactNode;
  aside?: ReactNode;
  contentClassName?: string;
}) {
  return (
    <div className="space-y-6">
      <section className="relative overflow-hidden rounded-[32px] border border-white/10 bg-[linear-gradient(180deg,rgba(19,19,27,0.96),rgba(12,12,18,0.9))] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.35)] backdrop-blur-xl sm:p-8">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(124,96,255,0.18),transparent_26%),radial-gradient(circle_at_20%_0%,rgba(66,133,255,0.1),transparent_28%)]" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.22em] text-white/50">
              <span className="h-2 w-2 rounded-full bg-violet-400 shadow-[0_0_12px_rgba(139,92,246,0.65)]" />
              {eyebrow}
            </div>
            <div className="space-y-2">
              <h1 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                {title}
              </h1>
              <p className="max-w-2xl text-sm leading-6 text-white/55 sm:text-base">
                {description}
              </p>
            </div>
          </div>

          {actions ? <div className="relative">{actions}</div> : null}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_0.95fr]">
        <div className={contentClassName}>{children}</div>
        {aside ? <div>{aside}</div> : null}
      </div>
    </div>
  );
}
