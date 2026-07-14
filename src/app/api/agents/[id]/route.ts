import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const agentSelect = {
    id: true,
    name: true,
    description: true,
    type: { select: { id: true, name: true } },
    status: { select: { id: true, name: true } },
    organizationId: true,
    companyId: true,
    createdById: true,
    createdAt: true,
    updatedAt: true,
};

type ScopedUser = {
    id: string;
    role: { name: string };
    organizationId: string | null;
    companyId: string | null;
};

type ScopedAgent = {
    organizationId: string;
    companyId: string;
};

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

function canAccessAgent(user: ScopedUser, agent: ScopedAgent): boolean {
    if (user.role.name === "PLATFORM_ADMIN") return true;
    if (user.role.name === "ORG_MANAGER") return user.organizationId === agent.organizationId;
    return (
        user.organizationId === agent.organizationId &&
        user.companyId === agent.companyId
    );
}

function canModifyAgent(user: ScopedUser, agent: ScopedAgent): boolean {
    if (user.role.name === "EMPLOYEE") return false;
    return canAccessAgent(user, agent);
}

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { requester, error } = await getRequester();
    if (error) return error;

    const agent = await prisma.agent.findUnique({
        where: { id, deletedAt: null },
        select: agentSelect,
    });

    if (!agent) {
        return NextResponse.json({ error: "Agent not found" }, { status: 404 });
    }

    if (!canAccessAgent(requester!, agent)) {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    return NextResponse.json(agent, { status: 200 });
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { requester, error } = await getRequester();
    if (error) return error;

    const agent = await prisma.agent.findUnique({
        where: { id, deletedAt: null },
        select: { id: true, organizationId: true, companyId: true },
    });

    if (!agent) {
        return NextResponse.json({ error: "Agent not found" }, { status: 404 });
    }

    if (!canModifyAgent(requester!, agent)) {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    const { name, description, statusId } = await req.json();

    if (!name && description === undefined && !statusId) {
        return NextResponse.json(
            { error: "at least one of name, description, or statusId is required" },
            { status: 400 }
        );
    }

    const updated = await prisma.agent.update({
        where: { id },
        data: {
            ...(name && { name }),
            ...(description !== undefined && { description }),
            ...(statusId && { statusId }),
        },
        select: agentSelect,
    });

    return NextResponse.json(
        { message: "Agent updated successfully", data: updated },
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

    const agent = await prisma.agent.findUnique({
        where: { id, deletedAt: null },
        select: { id: true, organizationId: true, companyId: true },
    });

    if (!agent) {
        return NextResponse.json({ error: "Agent not found" }, { status: 404 });
    }

    if (!canModifyAgent(requester!, agent)) {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    await prisma.agent.update({
        where: { id },
        data: { deletedAt: new Date() },
    });

    return NextResponse.json({ message: "Agent deleted successfully" }, { status: 200 });
}
