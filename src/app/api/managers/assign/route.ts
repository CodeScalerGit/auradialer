import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/get-current-user";

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Not logged in" }, { status: 401 });
    if (user.role !== "org-manager") {
      return NextResponse.json({ error: "Not allowed" }, { status: 403 });
    }

    const { managerId, companyId } = await req.json();
    if (!managerId || !companyId) {
      return NextResponse.json({ error: "managerId and companyId required" }, { status: 400 });
    }

    // manager aur company dono isi org ke hone chahiye
    const [manager, company] = await Promise.all([
      prisma.user.findUnique({ where: { id: managerId } }),
      prisma.company.findUnique({ where: { id: companyId } }),
    ]);

    if (!manager || manager.organizationId !== user.organization.id) {
      return NextResponse.json({ error: "Manager not found in your org" }, { status: 404 });
    }
    if (!company || company.organizationId !== user.organization.id) {
      return NextResponse.json({ error: "Company not found in your org" }, { status: 404 });
    }

    // already assigned?
    const existing = await prisma.companyManagerAssignment.findUnique({
      where: { companyId_userId: { companyId, userId: managerId } },
    });
    if (existing) {
      return NextResponse.json({ error: "Already assigned" }, { status: 409 });
    }

    const assignment = await prisma.companyManagerAssignment.create({
      data: { companyId, userId: managerId },
    });

    return NextResponse.json({ id: assignment.id, message: "Assigned" });
  } catch (err) {
    console.error("Assign error:", err);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}

// delete handle 

export async function DELETE(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "Not logged in" }, { status: 401 });
    if (user.role !== "org-manager") {
      return NextResponse.json({ error: "Not allowed" }, { status: 403 });
    }

    const { managerId, companyId } = await req.json();
    if (!managerId || !companyId) {
      return NextResponse.json({ error: "managerId and companyId required" }, { status: 400 });
    }

    await prisma.companyManagerAssignment.deleteMany({
      where: { companyId, userId: managerId },
    });

    return NextResponse.json({ message: "Unassigned" });
  } catch (err) {
    console.error("Unassign error:", err);
    return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
  }
}