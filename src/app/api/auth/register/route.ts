import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { organizationName, managerName, email } = await req.json();

    if (!organizationName || !managerName || !email) {
      return NextResponse.json({ error: "All fields required" }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    const existingOrg = await prisma.organization.findUnique({
      where: { name: organizationName },
    });
    if (existingOrg) {
      return NextResponse.json({ error: "Organization name already taken" }, { status: 409 });
    }

    const orgManagerRole = await prisma.role.findUnique({
      where: { name: "ORG_MANAGER" },
    });
    if (!orgManagerRole) {
      return NextResponse.json({ error: "ORG_MANAGER role not found" }, { status: 500 });
    }

    const result = await prisma.$transaction(async (tx) => {
      const org = await tx.organization.create({
        data: { name: organizationName },
      });

      const user = await tx.user.create({
        data: {
          email,
          name: managerName,
          roleId: orgManagerRole.id,
          organizationId: org.id,
        },
      });

      return { org, user };
    });

    return NextResponse.json({
      message: "Registered successfully",
      organizationId: result.org.id,
      userId: result.user.id,
    });
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}