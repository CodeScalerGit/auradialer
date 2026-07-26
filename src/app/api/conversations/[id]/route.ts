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

async function getConversationInScope(
    id: string,
    requester: { role: { name: string }; organizationId: string | null; companyId: string | null }
) {
    const agentWhere: Record<string, unknown> = { deletedAt: null };

    if (requester.role.name === "ORG_MANAGER") {
        agentWhere.organizationId = requester.organizationId;
    } else if (["COMPANY_MANAGER", "EMPLOYEE"].includes(requester.role.name)) {
        agentWhere.organizationId = requester.organizationId;
        agentWhere.companyId = requester.companyId;
    }

    return prisma.conversation.findFirst({
        where: { id, agent: agentWhere },
        select: { id: true },
    });
}

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { requester, error } = await getRequester();
    if (error) return error;

    const scopeCheck = await getConversationInScope(id, requester!);
    if (!scopeCheck) {
        return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    }

    const conversation = await prisma.conversation.findUnique({
        where: { id },
        select: conversationSelect,
    });

    return NextResponse.json(conversation, { status: 200 });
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

    const scopeCheck = await getConversationInScope(id, requester!);
    if (!scopeCheck) {
        return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    }

    const { statusId, endTime, context } = await req.json();

    const updated = await prisma.conversation.update({
        where: { id },
        data: {
            ...(statusId && { statusId }),
            ...(endTime && { endTime: new Date(endTime) }),
            ...(context !== undefined && { context }),
        },
        select: conversationSelect,
    });

    return NextResponse.json(
        { message: "Conversation updated successfully", data: updated },
        { status: 200 }
    );
}
