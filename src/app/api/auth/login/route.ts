import { NextRequest, NextResponse } from "next/server";
import { findUserByEmail, storeOTP } from "@/lib/auth";
import { sendOTP } from "@/lib/nodemailer";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const user = await findUserByEmail(email);

    if (!user) {
      return NextResponse.json(
        { error: "No account found with this email." },
        { status: 404 },
      );
    }

    const otp = crypto.randomInt(100000, 999999).toString();

    await storeOTP(user.id, otp);
    await sendOTP(user.email, otp);

    return NextResponse.json(
      {
        message: "OTP sent successfully",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Login Error:", error);

    return NextResponse.json(
      {
        error: "Something went wrong. Please try again.",
      },
      { status: 500 },
    );
  }
}
