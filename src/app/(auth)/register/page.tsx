"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Mail, User, Building2 } from "lucide-react";
import { toast } from "sonner";
import Input from "@/components/Input";

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const payload = {
      organizationName: formData.get("organizationName"),
      managerName: formData.get("managerName"),
      email: formData.get("email"),
    };

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");

      toast.success("Account created successfully!");
      console.log("Registered:", data);
      // next step: OTP verify page pe redirect
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong";
      toast.error(msg);
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-7">
      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-100">
          Create Account
        </h1>
        <p className="text-[15px] text-zinc-500">
          Register your organization and admin account.
        </p>
      </div>

      <div className="space-y-5">
        <Input
          label="Organization Name"
          name="organizationName"
          icon={Building2}
          type="text"
          placeholder="Enter your organization name"
          required
        />

        <Input
          label="Manager Name"
          name="managerName"
          icon={User}
          type="text"
          placeholder="Enter your full name"
          required
        />

        <Input
          label="Email"
          name="email"
          icon={Mail}
          type="email"
          placeholder="Enter your email"
          required
        />
      </div>

      {error && <p className="text-sm text-red-400 text-center">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-zinc-100 py-3.5 font-medium text-black transition-all duration-300 hover:bg-white hover:shadow-xl active:scale-[0.98] disabled:opacity-60"
      >
        {loading ? "Creating..." : "Create Account"}
        <ArrowRight
          size={18}
          className="transition-transform duration-300 group-hover:translate-x-1"
        />
      </button>

      <div className="flex items-center gap-4">
        <div className="h-px flex-1 bg-white/10" />
        <span className="text-xs uppercase tracking-[0.25em] text-zinc-600">OR</span>
        <div className="h-px flex-1 bg-white/10" />
      </div>

      <p className="text-center text-sm text-zinc-400">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-zinc-200 transition-colors duration-300 hover:text-white">
          Sign In
        </Link>
      </p>
    </form>
  );
}