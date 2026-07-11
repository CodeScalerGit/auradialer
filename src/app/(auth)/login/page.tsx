// every kinda .. user will be authenticated ... in this !!!! got that !!! 
// data toh users ka hoga in my db ... even of kthe company org and employee (manually registeered by the org manager)
// they just have to own their username or email and password .. to enter their dasboard .. 
// authorization part will be handled in the backend !! like there is role model ==> 
// on the basis of which i can allow my different users to access their functionalities only  they can see !!! thats its 
// nothing big !!! 
"use client";

import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";
import Input from "@/components/Input";
import PasswordInput from "@/components/PasswordInput";

export default function LoginPage() {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // TODO: Backend login API
    console.log("Login Submitted");
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-7"
    >

      <div className="space-y-2 text-center">
        <h1 className="text-3xl font-semibold tracking-tight text-zinc-100">
          Welcome Back
        </h1>

        <p className="text-[15px] text-zinc-500">
          Sign in to continue to your workspace.
        </p>
      </div>

      <div className="space-y-5">
        <Input
          label="Email or Username"
          icon={Mail}
          type="text"
          placeholder="Enter your email or username"
          required
        />

        <PasswordInput
          label="Password"
          placeholder="Enter your password"
          required
        />
      </div>

      <div className="flex items-center justify-between text-sm">
        <label className="flex cursor-pointer items-center gap-2 text-zinc-400">
          <input
            type="checkbox"
            className="
              h-4
              w-4
              rounded
              border
              border-white/20
              bg-transparent
              accent-white
            "
          />

          Remember me
        </label>

        <Link
          href="#"
          className="text-zinc-400 transition-colors duration-300 hover:text-white"
        >
          Forgot Password?
        </Link>
      </div>

      <button
        type="submit"
        className="
          group
          flex
          w-full
          items-center
          justify-center
          gap-2
          rounded-2xl
          bg-zinc-100
          py-3.5
          font-medium
          text-black
          transition-all
          duration-300
          hover:bg-white
          hover:shadow-xl
          active:scale-[0.98]
        "
      >
        Sign In

        <ArrowRight
          size={18}
          className="transition-transform duration-300 group-hover:translate-x-1"
        />
      </button>

      <div className="flex items-center gap-4">
        <div className="h-px flex-1 bg-white/10" />

        <span className="text-xs uppercase tracking-[0.25em] text-zinc-600">
          OR
        </span>

        <div className="h-px flex-1 bg-white/10" />
      </div>

      <p className="text-center text-sm text-zinc-400">
        Don't have an account?{" "}
        <Link
          href="/register"
          className="font-medium text-zinc-200 transition-colors duration-300 hover:text-white"
        >
          Create Account
        </Link>
      </p>
    </form>
  );
}