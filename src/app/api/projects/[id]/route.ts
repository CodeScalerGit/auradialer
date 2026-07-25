import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getScopeWhere } from "@/lib/scope";

const projectSelect = {
    id: true,
    name: true,
    description: true,
    organizationId: true,
    companyId: true,
    createdAt: true,
    updatedAt: true,
    agents: {
        select: {
            agent: { select: { id: true, name: true, status: { select: { name: true } } } },
            createdAt: true,
        },
    },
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

    const project = await prisma.project.findFirst({
        where: { id, ...getScopeWhere(requester!) },
        select: projectSelect,
    });

    if (!project) {
        return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json(project, { status: 200 });
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { requester, error } = await getRequester();
    if (error) return error;

    if (!["PLATFORM_ADMIN", "ORG_MANAGER", "COMPANY_MANAGER"].includes(requester!.role.name)) {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    const existing = await prisma.project.findFirst({
        where: { id, ...getScopeWhere(requester!) },
        select: { id: true },
    });

    if (!existing) {
        return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const { name, description } = await req.json();

    const updated = await prisma.project.update({
        where: { id },
        data: {
            ...(name && { name }),
            ...(description !== undefined && { description }),
        },
        select: projectSelect,
    });

    return NextResponse.json(
        { message: "Project updated successfully", data: updated },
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

    if (!["PLATFORM_ADMIN", "ORG_MANAGER", "COMPANY_MANAGER"].includes(requester!.role.name)) {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    const existing = await prisma.project.findFirst({
        where: { id, ...getScopeWhere(requester!) },
        select: { id: true },
    });

    if (!existing) {
        return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    await prisma.project.delete({ where: { id } });

    return NextResponse.json({ message: "Project deleted successfully" }, { status: 200 });
}
