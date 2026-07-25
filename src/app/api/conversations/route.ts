import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const conversationSelect = {
    id: true,
    endUserId: true,
    startTime: true,
    endTime: true,
    context: true,
    agent: { select: { id: true, name: true, organizationId: true, companyId: true } },
    channel: { select: { id: true, name: true } },
    status: { select: { id: true, name: true } },
    call: { select: { id: true } },
    createdAt: true,
    updatedAt: true,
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

    if (!["PLATFORM_ADMIN", "ORG_MANAGER", "COMPANY_MANAGER"].includes(requester!.role.name)) {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    if (!requester!.organizationId) {
        return NextResponse.json({ error: "User has no organization" }, { status: 400 });
    }

    const { agentId, endUserId, channelId, statusId, callId, context } = await req.json();

    if (!agentId || !endUserId || !channelId || !statusId) {
        return NextResponse.json(
            { error: "agentId, endUserId, channelId, and statusId are required" },
            { status: 400 }
        );
    }

    // Verify agent is in scope
    const agentWhere: Record<string, unknown> = { id: agentId, deletedAt: null };
    if (requester!.role.name === "ORG_MANAGER") {
        agentWhere.organizationId = requester!.organizationId;
    } else if (requester!.role.name === "COMPANY_MANAGER") {
        agentWhere.organizationId = requester!.organizationId;
        agentWhere.companyId = requester!.companyId;
    }

    const agent = await prisma.agent.findFirst({ where: agentWhere, select: { id: true } });
    if (!agent) {
        return NextResponse.json({ error: "Agent not found" }, { status: 404 });
    }

    const conversation = await prisma.conversation.create({
        data: { agentId, endUserId, channelId, statusId, callId, context },
        select: conversationSelect,
    });

    return NextResponse.json(
        { message: "Conversation created successfully", data: conversation },
        { status: 201 }
    );
}

export async function GET() {
    const { requester, error } = await getRequester();
    if (error) return error;

    // Scope conversations through their agent
    const agentWhere: Record<string, unknown> = { deletedAt: null };

    if (requester!.role.name === "ORG_MANAGER") {
        agentWhere.organizationId = requester!.organizationId;
    } else if (["COMPANY_MANAGER", "EMPLOYEE"].includes(requester!.role.name)) {
        agentWhere.organizationId = requester!.organizationId;
        agentWhere.companyId = requester!.companyId;
    }

    const conversations = await prisma.conversation.findMany({
        where: { agent: agentWhere },
        select: conversationSelect,
        orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(conversations, { status: 200 });
}
