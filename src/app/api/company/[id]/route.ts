import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getSession();

  if (session === null) {
    return NextResponse.json({ error: "not logged in" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    include: { role: true },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  if (user.role.name !== "ORG_MANAGER") {
    return NextResponse.json({ error: "not allowed" }, { status: 403 });
  }

  if (!user.organizationId) {
    return NextResponse.json({ error: "no organizationId" }, { status: 400 });
  }

  const { id } = await params;

  const company = await prisma.company.findFirst({
    where: {
      id,
      organizationId: user.organizationId,
    },
    select: { id: true },
  });

  if (!company) {
    return NextResponse.json({ error: "Company not found" }, { status: 404 });
  }

  await prisma.$transaction([
    prisma.user.updateMany({
      where: { companyId: id },
      data: { companyId: null },
    }),
    prisma.company.delete({
      where: { id },
    }),
  ]);

  return NextResponse.json({ message: "Company deleted successfully" }, { status: 200 });
}
