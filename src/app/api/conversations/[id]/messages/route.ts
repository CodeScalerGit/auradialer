import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const messageSelect = {
    id: true,
    content: true,
    mediaUrl: true,
    mediaType: true,
    timestamp: true,
    isRead: true,
    sender: { select: { id: true, name: true } },
    deliveryStatus: { select: { id: true, name: true } },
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

// GET /api/conversations/[id]/messages — list all messages in this conversation
export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { requester, error } = await getRequester();
    if (error) return error;

    const conversation = await getConversationInScope(id, requester!);
    if (!conversation) {
        return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    }

    const messages = await prisma.message.findMany({
        where: { conversationId: id },
        select: messageSelect,
        orderBy: { timestamp: "asc" },
    });

    return NextResponse.json(messages, { status: 200 });
}

// POST /api/conversations/[id]/messages — add a message
export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { requester, error } = await getRequester();
    if (error) return error;

    const conversation = await getConversationInScope(id, requester!);
    if (!conversation) {
        return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    }

    const { senderId, content, mediaUrl, mediaType, deliveryStatusId } = await req.json();

    if (!senderId) {
        return NextResponse.json({ error: "senderId is required" }, { status: 400 });
    }

    if (!content && !mediaUrl) {
        return NextResponse.json(
            { error: "at least one of content or mediaUrl is required" },
            { status: 400 }
        );
    }

    const message = await prisma.message.create({
        data: {
            conversationId: id,
            senderId,
            content,
            mediaUrl,
            mediaType,
            deliveryStatusId,
        },
        select: messageSelect,
    });

    return NextResponse.json(
        { message: "Message created successfully", data: message },
        { status: 201 }
    );
}
