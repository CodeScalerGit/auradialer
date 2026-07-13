import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getScopeWhere } from "@/lib/scope";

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

    const group = await prisma.contactGroup.findFirst({
        where: { id, deletedAt: null, ...getScopeWhere(requester!) },
    });

    if (!group) {
        return NextResponse.json({ error: "group not found" }, { status: 404 });
    }

    return NextResponse.json(group, { status: 200 });
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { requester, error } = await getRequester();

    if (error) return error;

    const existing = await prisma.contactGroup.findFirst({
        where: { id, deletedAt: null, ...getScopeWhere(requester!) },
    });

    if (!existing) {
        return NextResponse.json({ error: "group not found" }, { status: 404 });
    }

    const { name, description } = await req.json();

    const updated = await prisma.contactGroup.update({
        where: { id },
        data: { name, description },
    });

    return NextResponse.json(
        { message: "Group updated successfully", data: updated },
        { status: 200 }
    );
}

export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { requester, error } = await getRequester();

    if (error) return error;

    const existing = await prisma.contactGroup.findFirst({
        where: { id, deletedAt: null, ...getScopeWhere(requester!) },
    });

    if (!existing) {
        return NextResponse.json({ error: "group not found" }, { status: 404 });
    }

    await prisma.contactGroup.update({
        where: { id },
        data: { deletedAt: new Date() },
    });

    return NextResponse.json(
        { message: "Group deleted successfully" },
        { status: 200 }
    );
}