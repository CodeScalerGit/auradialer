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

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { requester, error } = await getRequester();
    if (error) return error;

    if (requester!.role.name !== "PLATFORM_ADMIN") {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    const org = await prisma.organization.findUnique({
        where: { id },
        select: orgSelect,
    });

    if (!org) {
        return NextResponse.json({ error: "Organization not found" }, { status: 404 });
    }

    return NextResponse.json(org, { status: 200 });
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { requester, error } = await getRequester();
    if (error) return error;

    if (requester!.role.name !== "PLATFORM_ADMIN") {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    const org = await prisma.organization.findUnique({ where: { id } });
    if (!org) {
        return NextResponse.json({ error: "Organization not found" }, { status: 404 });
    }

    const { name } = await req.json();
    if (!name) {
        return NextResponse.json({ error: "name is required" }, { status: 400 });
    }

    const updated = await prisma.organization.update({
        where: { id },
        data: { name },
        select: orgSelect,
    });

    return NextResponse.json({ message: "Organization updated successfully", data: updated }, { status: 200 });
}

export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { requester, error } = await getRequester();
    if (error) return error;

    if (requester!.role.name !== "PLATFORM_ADMIN") {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    const org = await prisma.organization.findUnique({ where: { id } });
    if (!org) {
        return NextResponse.json({ error: "Organization not found" }, { status: 404 });
    }

    await prisma.organization.delete({ where: { id } });

    return NextResponse.json({ message: "Organization deleted successfully" }, { status: 200 });
}
