"use client";

import { InputHTMLAttributes } from "react";
import { LucideIcon } from "lucide-react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon: LucideIcon;
  error?: string;
}

export default function Input({
  label,
  icon: Icon,
  error,
  className = "",
  ...props
}: InputProps) {
  return (
    <div className="w-full">
      <label className="mb-2 block text-sm font-medium tracking-wide text-zinc-300">
        {label}
      </label>

      <div className="group relative">
        <Icon
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 transition-colors duration-200 group-focus-within:text-white"
        />

        <input
          {...props}
          className={`
            w-full rounded-2xl border border-zinc-800 bg-[#18181B] pl-12 py-3.5 pr-4 text-[15px] text-white placeholder:text-zinc-500 outline-none transition-all duration-300 focus:border-white focus:bg-[#202024]
            ${className}
            `}
        />
      </div>

      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
    </div>
  );
}
