import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const orgSelect = {
    id: true,
    name: true,
    createdById: true,
    createdAt: true,
    updatedAt: true,
    _count: { select: { companies: true, users: true } },
};

async function getRequester() {
    const session = await getSession();

    if (session === null) {
        return { error: NextResponse.json({ error: "not logged in" }, { status: 401 }) };
    }

    const requester = await prisma.user.findFirst({
        where: { id: session.userId, deletedAt: null },
        include: { role: true },
    });

    if (!requester) {
        return { error: NextResponse.json({ error: "User not found" }, { status: 404 }) };
    }

    return { requester };
}

export async function POST(req: NextRequest) {
    const { requester, error } = await getRequester();
    if (error) return error;

    if (requester!.role.name !== "PLATFORM_ADMIN") {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    const { name } = await req.json();

    if (!name) {
        return NextResponse.json({ error: "name is required" }, { status: 400 });
    }

    const existing = await prisma.organization.findUnique({ where: { name } });
    if (existing) {
        return NextResponse.json({ error: "Organization already exists" }, { status: 400 });
    }

    const org = await prisma.organization.create({
        data: { name, createdById: requester!.id },
        select: orgSelect,
    });

    return NextResponse.json({ message: "Organization created successfully", data: org }, { status: 201 });
}

export async function GET() {
    const { requester, error } = await getRequester();
    if (error) return error;

    if (requester!.role.name !== "PLATFORM_ADMIN") {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    const orgs = await prisma.organization.findMany({
        select: orgSelect,
        orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(orgs, { status: 200 });
}
