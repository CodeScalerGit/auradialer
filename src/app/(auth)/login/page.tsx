"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Mail } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

import Input from "@/components/Input";
import OTPInput from "@/components/OTPInput";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const sendOTP = async () => {
    if (!email.trim()) {
      toast.error("Please enter your registered email.");
      return;
    }

    try {
      setLoading(true);

      const { data } = await axios.post(
        "http://localhost:3000/api/auth/login",
        {
          email,
        },
      );

      setOtpSent(true);

      toast.success(data.message);

      toast("Check your inbox", {
        description: "We've sent a 6-digit OTP to your registered email.",
      });
    } catch (error: any) {
      console.log("Axios Error:", error);
      toast.error(error.response?.data?.error || "Failed to send OTP.");
    } finally {
      setLoading(false);
    }
  };

  const verifyOTP = async () => {
    if (otp.length !== 6) {
      toast.error("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      const { data } = await axios.post(
        "http://localhost:3000/api/auth/verify-otp",
        {
          email,
          otp,
        },
      );

      toast.success(data.message);

      const { data: user } = await axios.get("http://localhost:3000/api/auth/me");
      
      switch (user.role) {
        case "PLATFORM_ADMIN":
          router.replace("/admin"); // ohh i directly do that here !!!! 
          // DASHBOARD PE FHENK DIYA ISNE!!! 
          break;

        case "ORG_MANAGER":
          router.replace("/dashboard");
          break;

        case "company-manager":
          router.replace("/dashboard");
          break;

        case "employee":
          router.replace("/dashboard");
          break;

        default:
          toast.error("Invalid user role");
      }
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Invalid OTP.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-7">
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
          label="Email"
          icon={Mail}
          type="email"
          placeholder="Enter your registered email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={otpSent}
          required
        />

        {otpSent && (
          <OTPInput value={otp} onChange={setOtp} onEnter={verifyOTP} />
        )}
      </div>

      {!otpSent ? (
        <button
          type="button"
          onClick={sendOTP}
          disabled={loading || !email.trim()}
          className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-zinc-100 py-3.5 font-medium text-black transition-all duration-300 hover:bg-white hover:shadow-xl active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "Sending OTP..." : "Send OTP"}

          <ArrowRight
            size={18}
            className="transition-transform duration-300 group-hover:translate-x-1"
          />
        </button>
      ) : (
        <>
          <button
            type="button"
            onClick={verifyOTP}
            disabled={loading || otp.length !== 6}
            className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-zinc-100 py-3.5 font-medium text-black transition-all duration-300 hover:bg-white hover:shadow-xl active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Verifying..." : "Verify & Sign In"}

            <ArrowRight
              size={18}
              className="transition-transform duration-300 group-hover:translate-x-1"
            />
          </button>

          <div className="flex items-center justify-between text-sm">
            <button
              type="button"
              onClick={sendOTP}
              disabled={loading}
              className="text-zinc-400 transition-colors duration-300 hover:text-white disabled:opacity-50"
            >
              Resend OTP
            </button>

            <button
              type="button"
              onClick={() => {
                setOtpSent(false);
                setOtp("");
              }}
              className="text-zinc-400 transition-colors duration-300 hover:text-white"
            >
              Change Email
            </button>
          </div>
        </>
      )}
    </div>
  );
}
