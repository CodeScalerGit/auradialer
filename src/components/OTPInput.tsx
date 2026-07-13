"use client";

import { useEffect, useRef } from "react";

interface OTPInputProps {
  value: string;
  onChange: (value: string) => void;
  onEnter?: () => void;
  length?: number;
}

export default function OTPInput({
  value,
  onChange,
  onEnter,
  length = 6,
}: OTPInputProps) {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleChange = (index: number, inputValue: string) => {
    const digit = inputValue.replace(/\D/g, "");

    if (!digit) {
      const otpArray = value.split("");
      otpArray[index] = "";
      onChange(otpArray.join(""));
      return;
    }

    const otpArray = value.split("");

    otpArray[index] = digit[digit.length - 1];

    const newOtp = otpArray.join("");

    onChange(newOtp);

    if (index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number
  ) => {
    if (e.key === "Backspace") {
      if (value[index]) {
        const otpArray = value.split("");
        otpArray[index] = "";
        onChange(otpArray.join(""));
      } else if (index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    }

    if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowRight" && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }

    if (e.key === "Enter") {
      onEnter?.();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();

    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, length);

    if (!pasted) return;

    onChange(pasted);

    const lastIndex = Math.min(pasted.length, length) - 1;

    inputRefs.current[lastIndex]?.focus();
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium tracking-wide text-zinc-300">
        OTP
      </label>

      <div className="flex justify-between gap-3">
        {Array.from({ length }).map((_, index) => (
          <input
            key={index}
            ref={(el) => {
              inputRefs.current[index] = el;
            }}
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={1}
            value={value[index] || ""}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            onPaste={handlePaste}
            className="h-14 w-14 rounded-2xl border border-zinc-800 bg-[#18181B] text-center text-xl font-semibold text-white outline-none transition-all duration-300 focus:border-white focus:bg-[#202024]"
          />
        ))}
      </div>
    </div>
  );
}