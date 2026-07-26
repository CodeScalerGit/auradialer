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

    return prisma.agent.findFirst({ where, select: { id: true } });
}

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

    const config = await prisma.agentConfiguration.findUnique({
        where: { agentId: id },
    });

    if (!config) {
        return NextResponse.json({ error: "Configuration not found" }, { status: 404 });
    }

    return NextResponse.json(config, { status: 200 });
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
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

    const existing = await prisma.agentConfiguration.findUnique({ where: { agentId: id } });
    if (existing) {
        return NextResponse.json(
            { error: "Configuration already exists — use PATCH to update" },
            { status: 400 }
        );
    }

    const {
        voiceApiDetails,
        sipTrunkingConfig,
        speechRecognitionConfig,
        textToSpeechConfig,
        whatsappEnabled,
        whatsappApiDetails,
        nlpEngineConfig,
        conversationFlow,
        externalIntegrations,
        routingRules,
        stateManagementStrategy,
        stateStorageConfig,
        customSettings,
    } = await req.json();

    const config = await prisma.agentConfiguration.create({
        data: {
            agentId: id,
            voiceApiDetails,
            sipTrunkingConfig,
            speechRecognitionConfig,
            textToSpeechConfig,
            whatsappEnabled: whatsappEnabled ?? false,
            whatsappApiDetails,
            nlpEngineConfig,
            conversationFlow,
            externalIntegrations,
            routingRules,
            stateManagementStrategy: stateManagementStrategy ?? "SESSION_BASED",
            stateStorageConfig,
            customSettings,
        },
    });

    return NextResponse.json(
        { message: "Configuration created successfully", data: config },
        { status: 201 }
    );
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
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

    const existing = await prisma.agentConfiguration.findUnique({ where: { agentId: id } });
    if (!existing) {
        return NextResponse.json({ error: "Configuration not found" }, { status: 404 });
    }

    const body = await req.json();

    const allowedFields = [
        "voiceApiDetails",
        "sipTrunkingConfig",
        "speechRecognitionConfig",
        "textToSpeechConfig",
        "whatsappEnabled",
        "whatsappApiDetails",
        "nlpEngineConfig",
        "conversationFlow",
        "externalIntegrations",
        "routingRules",
        "stateManagementStrategy",
        "stateStorageConfig",
        "customSettings",
    ];

    const data: Record<string, unknown> = {};
    for (const field of allowedFields) {
        if (field in body) data[field] = body[field];
    }

    if (Object.keys(data).length === 0) {
        return NextResponse.json({ error: "no valid fields provided" }, { status: 400 });
    }

    const updated = await prisma.agentConfiguration.update({
        where: { agentId: id },
        data,
    });

    return NextResponse.json(
        { message: "Configuration updated successfully", data: updated },
        { status: 200 }
    );
}
