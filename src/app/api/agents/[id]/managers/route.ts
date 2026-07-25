import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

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

async function getAgentInScope(
    agentId: string,
    requester: { role: { name: string }; organizationId: string | null; companyId: string | null }
) {
    const where: Record<string, unknown> = { id: agentId, deletedAt: null };

    if (requester.role.name === "ORG_MANAGER") {
        where.organizationId = requester.organizationId;
    } else if (["COMPANY_MANAGER", "EMPLOYEE"].includes(requester.role.name)) {
        where.organizationId = requester.organizationId;
        where.companyId = requester.companyId;
    }

    return prisma.agent.findFirst({
        where,
        select: { id: true, organizationId: true, companyId: true },
    });
}

// GET /api/agents/[id]/managers — list managers assigned to this agent
export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { requester, error } = await getRequester();
    if (error) return error;

    const agent = await getAgentInScope(id, requester!);
    if (!agent) {
        return NextResponse.json({ error: "Agent not found" }, { status: 404 });
    }

    const assignments = await prisma.agentManagerAssignment.findMany({
        where: { agentId: id },
        include: {
            user: {
                select: { id: true, name: true, email: true, role: { select: { name: true } } },
            },
        },
        orderBy: { createdAt: "desc" },
    });

    const managers = assignments.map((a) => ({ ...a.user, assignedAt: a.createdAt }));

    return NextResponse.json(managers, { status: 200 });
}

// POST /api/agents/[id]/managers — assign a manager to this agent
// Body: { userId }
export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { requester, error } = await getRequester();
    if (error) return error;

    if (!["PLATFORM_ADMIN", "ORG_MANAGER", "COMPANY_MANAGER"].includes(requester!.role.name)) {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    const agent = await getAgentInScope(id, requester!);
    if (!agent) {
        return NextResponse.json({ error: "Agent not found" }, { status: 404 });
    }

    const { userId } = await req.json();
    if (!userId) {
        return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    // Ensure the user being assigned is a COMPANY_MANAGER in the same scope
    const targetUser = await prisma.user.findFirst({
        where: {
            id: userId,
            deletedAt: null,
            organizationId: agent.organizationId,
            companyId: agent.companyId,
            role: { name: "COMPANY_MANAGER" },
        },
        select: { id: true },
    });

    if (!targetUser) {
        return NextResponse.json(
            { error: "User not found or not a company manager in this agent's scope" },
            { status: 404 }
        );
    }

    const existing = await prisma.agentManagerAssignment.findFirst({
        where: { agentId: id, userId },
    });

    if (existing) {
        return NextResponse.json({ error: "User is already assigned to this agent" }, { status: 400 });
    }

    const assignment = await prisma.agentManagerAssignment.create({
        data: { agentId: id, userId },
    });

    return NextResponse.json(
        { message: "Manager assigned successfully", data: assignment },
        { status: 201 }
    );
}

// DELETE /api/agents/[id]/managers — unassign a manager
// Body: { userId }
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

    const agent = await getAgentInScope(id, requester!);
    if (!agent) {
        return NextResponse.json({ error: "Agent not found" }, { status: 404 });
    }

    const { userId } = await req.json();
    if (!userId) {
        return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    const assignment = await prisma.agentManagerAssignment.findFirst({
        where: { agentId: id, userId },
    });

    if (!assignment) {
        return NextResponse.json({ error: "Assignment not found" }, { status: 404 });
    }

    await prisma.agentManagerAssignment.delete({ where: { id: assignment.id } });

    return NextResponse.json({ message: "Manager unassigned successfully" }, { status: 200 });
}
