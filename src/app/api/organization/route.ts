import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"

export async function POST(req: NextRequest) {
    const session = await getSession();

    if (session === null) {
        return NextResponse.json({ error: "not logged in" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
        where: { id: session.userId },
        include: { role: true }
    })

    if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (user.role.name !== "PLATFORM_ADMIN") {
        return NextResponse.json({ error: "not allowed" }, { status: 403 })
    }

    const { name } = await req.json();

    if (!name) {
        return NextResponse.json({ error: "no name" }, { status: 400 });
    }

    const org = await prisma.organization.findUnique({ where: { name: name } });
    if (org) {
        return NextResponse.json({ error: "Organization already exists" }, { status: 400 });
    }

    const createdOrg = await prisma.organization.create({
        data: { name, createdById: user.id }
    })

    return NextResponse.json({ message: "Organization created successfully", data: createdOrg }, { status: 201 });
}
