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

// GET /api/projects/[id]/agents — list agents assigned to this project
export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { requester, error } = await getRequester();
    if (error) return error;

    const project = await prisma.project.findFirst({
        where: { id, ...getScopeWhere(requester!) },
        select: { id: true },
    });

    if (!project) {
        return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const assignments = await prisma.projectAssignment.findMany({
        where: { projectId: id },
        include: {
            agent: {
                select: {
                    id: true,
                    name: true,
                    description: true,
                    type: { select: { name: true } },
                    status: { select: { name: true } },
                },
            },
        },
        orderBy: { createdAt: "desc" },
    });

    const agents = assignments.map((a) => ({ ...a.agent, assignedAt: a.createdAt }));

    return NextResponse.json(agents, { status: 200 });
}

// POST /api/projects/[id]/agents — assign an agent to this project
// Body: { agentId }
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

    const project = await prisma.project.findFirst({
        where: { id, ...getScopeWhere(requester!) },
        select: { id: true, organizationId: true, companyId: true },
    });

    if (!project) {
        return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const { agentId } = await req.json();
    if (!agentId) {
        return NextResponse.json({ error: "agentId is required" }, { status: 400 });
    }

    const agent = await prisma.agent.findFirst({
        where: {
            id: agentId,
            organizationId: project.organizationId,
            companyId: project.companyId,
            deletedAt: null,
        },
        select: { id: true },
    });

    if (!agent) {
        return NextResponse.json({ error: "Agent not found" }, { status: 404 });
    }

    const existing = await prisma.projectAssignment.findUnique({
        where: { projectId_agentId: { projectId: id, agentId } },
    });

    if (existing) {
        return NextResponse.json({ error: "Agent is already assigned to this project" }, { status: 400 });
    }

    const assignment = await prisma.projectAssignment.create({
        data: { projectId: id, agentId },
    });

    return NextResponse.json(
        { message: "Agent assigned to project successfully", data: assignment },
        { status: 201 }
    );
}

// DELETE /api/projects/[id]/agents — remove an agent from this project
// Body: { agentId }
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

    const project = await prisma.project.findFirst({
        where: { id, ...getScopeWhere(requester!) },
        select: { id: true },
    });

    if (!project) {
        return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const { agentId } = await req.json();
    if (!agentId) {
        return NextResponse.json({ error: "agentId is required" }, { status: 400 });
    }

    const assignment = await prisma.projectAssignment.findUnique({
        where: { projectId_agentId: { projectId: id, agentId } },
    });

    if (!assignment) {
        return NextResponse.json({ error: "Agent is not assigned to this project" }, { status: 404 });
    }

    await prisma.projectAssignment.delete({
        where: { projectId_agentId: { projectId: id, agentId } },
    });

    return NextResponse.json({ message: "Agent removed from project successfully" }, { status: 200 });
}
