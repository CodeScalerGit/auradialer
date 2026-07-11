export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <main
      className="
      relative
      flex
      min-h-screen
      items-center
      justify-center
      overflow-hidden
      bg-[#0B0B0C]
    "
    >
      {/* Very soft background glow */}

      <div
        className="
        absolute
        h-175
        w-175
        rounded-full
        bg-white/5
        blur-[180px]
      "
      />

      <div
        className="
        relative
        w-full
        max-w-md
        rounded-[28px]
        border
        border-white/10
        bg-white/5
        p-10
        shadow-[0_10px_50px_rgba(0,0,0,0.45)]
        backdrop-blur-3xl
      "
      >
        {children}
      </div>
    </main>
  );
}