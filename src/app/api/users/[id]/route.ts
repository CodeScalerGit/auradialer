import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { canManage } from "@/lib/roles";

async function getRequester() {
    const session = await getSession();

    if (session === null) {
        return { error: NextResponse.json({ error: "not logged in" }, { status: 401 }) };
    }

    const requester = await prisma.user.findUnique({
        where: { id: session.userId },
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

    const target = await prisma.user.findFirst({
        where: { id, deletedAt: null },
        select: {
            id: true,
            email: true,
            name: true,
            role: { select: { name: true } },
            organizationId: true,
            companyId: true,
            createdAt: true,
            updatedAt: true,
        },
    });

    if (!target) {
        return NextResponse.json({ error: "user not found" }, { status: 404 });
    }

    const isSelf = requester!.id === target.id;

    if (!isSelf && !canManage(requester!, target)) {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    return NextResponse.json(target, { status: 200 });
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { requester, error } = await getRequester();

    if (error) return error;

    const target = await prisma.user.findFirst({
        where: { id, deletedAt: null },
        include: { role: true },
    });

    if (!target) {
        return NextResponse.json({ error: "user not found" }, { status: 404 });
    }

    if (!canManage(requester!, target)) {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    const { name } = await req.json();

    if (!name) {
        return NextResponse.json({ error: "name is required" }, { status: 400 });
    }

    const updatedUser = await prisma.user.update({
        where: { id },
        data: { name },
        select: {
            id: true,
            email: true,
            name: true,
            role: { select: { name: true } },
            organizationId: true,
            companyId: true,
            updatedAt: true,
        },
    });

    return NextResponse.json(
        { message: "User updated successfully", data: updatedUser },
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

    const target = await prisma.user.findFirst({
        where: { id, deletedAt: null },
        include: { role: true },
    });

    if (!target) {
        return NextResponse.json({ error: "user not found" }, { status: 404 });
    }

    if (!canManage(requester!, target)) {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    await prisma.user.update({
        where: { id },
        data: { deletedAt: new Date() },
    });

    return NextResponse.json(
        { message: "User deleted successfully" },
        { status: 200 }
    );
}