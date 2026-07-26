import { Toaster } from "sonner";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-x-hidden bg-[#07070d] px-4 py-10 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(120,94,255,0.28),_transparent_28%),radial-gradient(circle_at_75%_20%,_rgba(72,133,255,0.18),_transparent_24%),linear-gradient(180deg,_#090912_0%,_#06070b_100%)]" />
      <div className="pointer-events-none absolute left-0 top-0 h-72 w-72 rounded-full bg-indigo-500/12 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-24 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />

      <div className="relative w-full max-w-md rounded-[32px] border border-white/10 bg-[linear-gradient(180deg,rgba(19,19,27,0.96),rgba(12,12,18,0.9))] p-8 shadow-[0_24px_80px_rgba(0,0,0,0.35)] backdrop-blur-xl">
        {children}
      </div>

      <Toaster position="top-center" richColors />
    </div>
  );
}