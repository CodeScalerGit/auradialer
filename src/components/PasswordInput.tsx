"use client";

import { InputHTMLAttributes, useState } from "react";
import { Lock, Eye, EyeOff } from "lucide-react";

interface PasswordInputProps
  extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export default function PasswordInput({
  label,
  error,
  className = "",
  ...props
}: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="w-full">
      <label className="mb-2 block text-sm font-medium tracking-wide text-zinc-300">
        {label}
      </label>

      <div className="group relative">
        <Lock
          size={18}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 transition-colors duration-200 group-focus-within:text-white"
        />

        <input
          {...props}
          type={showPassword ? "text" : "password"}
          className={`
            w-full rounded-2xl border border-zinc-800 bg-[#18181B] py-3.5 pl-12 pr-12 text-[15px] text-white placeholder:text-zinc-500 outline-none transition-all duration-300 focus:border-white focus:bg-[#202024]
            ${className}
          `}
        />

        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 transition-colors duration-200 hover:text-white"
        >
          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>

      {error && (
        <p className="mt-2 text-sm text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}