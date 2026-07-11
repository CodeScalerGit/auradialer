import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { allowedCreations } from "@/lib/roles";

export async function GET() {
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

    const assignableRoleName = allowedCreations[user.role.name];

    if (!assignableRoleName) {
        return NextResponse.json([], { status: 200 });
    }

    const role = await prisma.role.findUnique({
        where: { name: assignableRoleName },
        select: { id: true, name: true, description: true },
    });

    return NextResponse.json(role ? [role] : [], { status: 200 });
}