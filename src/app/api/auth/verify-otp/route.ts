import { NextRequest, NextResponse } from "next/server";
import { findUserByEmail, verifyOTP, createSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { email, otp } = await req.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    if (!otp) {
      return NextResponse.json({ error: "OTP is required" }, { status: 400 });
    }

    if (await verifyOTP(email, otp)) {
      const user = await findUserByEmail(email);

      if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }

      await createSession(user.id, email);  // jwt setted to the cookies!! done !! 

      return NextResponse.json(
        { message: "Login successful" }, 
        { status: 200 },
      );
    } else {
      return NextResponse.json({ error: "Invalid OTP" }, { status: 400 });
    }
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 },
    );
  }
}
