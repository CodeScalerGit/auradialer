import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const callSelect = {
    id: true,
    agent: { select: { id: true, name: true } },
    status: { select: { id: true, name: true } },
    callType: { select: { id: true, name: true } },
    targetContact: { select: { id: true, name: true, phoneNumber: true } },
    originatingNumber: { select: { id: true, number: true } },
    initiator: { select: { id: true, name: true, email: true } },
    inboundCallFrom: true,
    scheduledAt: true,
    initiatedAt: true,
    endedAt: true,
    organizationId: true,
    companyId: true,
    isRepeated: true,
    parentCallId: true,
    createdAt: true,
    updatedAt: true,
};

export async function POST(req: NextRequest) {
    const session = await getSession();

    if (session === null) {
        return NextResponse.json({ error: "not logged in" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
        where: { id: session.userId },
        include: { role: true },
    });

    if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (!["COMPANY_MANAGER", "EMPLOYEE"].includes(user.role.name)) {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    if (!user.organizationId || !user.companyId) {
        return NextResponse.json(
            { error: "User has no organization or company" },
            { status: 400 }
        );
    }

    const {
        agentId,
        statusId,
        callTypeId,
        targetContactId,
        originatingNumberId,
        scheduledAt,
        inboundCallFrom,
        bulkCallGroupId,
        isRepeated,
        parentCallId,
    } = await req.json();

    if (!agentId || !statusId || !callTypeId) {
        return NextResponse.json(
            { error: "agentId, statusId, and callTypeId are required" },
            { status: 400 }
        );
    }

    // Ensure the agent belongs to the user's company
    const agent = await prisma.agent.findFirst({
        where: {
            id: agentId,
            organizationId: user.organizationId,
            companyId: user.companyId,
        },
    });

    if (!agent) {
        return NextResponse.json({ error: "Agent not found" }, { status: 404 });
    }

    const call = await prisma.call.create({
        data: {
            organizationId: user.organizationId,
            companyId: user.companyId,
            agentId,
            statusId,
            callTypeId,
            initiatorId: user.id,
            targetContactId,
            originatingNumberId,
            scheduledAt: scheduledAt ? new Date(scheduledAt) : undefined,
            inboundCallFrom,
            bulkCallGroupId,
            isRepeated: isRepeated ?? false,
            parentCallId,
        },
        select: callSelect,
    });

    return NextResponse.json(
        { message: "Call created successfully", data: call },
        { status: 201 }
    );
}

export async function GET() {
    const session = await getSession();

    if (session === null) {
        return NextResponse.json({ error: "not logged in" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
        where: { id: session.userId },
        include: { role: true },
    });

    if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const where: Record<string, unknown> = {};

    if (user.role.name === "PLATFORM_ADMIN") {
        // no filter — sees all calls
    } else if (user.role.name === "ORG_MANAGER") {
        where.organizationId = user.organizationId;
    } else if (user.role.name === "COMPANY_MANAGER") {
        where.organizationId = user.organizationId;
        where.companyId = user.companyId;
    } else if (user.role.name === "EMPLOYEE") {
        // employees only see calls they initiated
        where.organizationId = user.organizationId;
        where.companyId = user.companyId;
        where.initiatorId = user.id;
    } else {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    const calls = await prisma.call.findMany({
        where: { ...where, deletedAt: null },
        select: callSelect,
        orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(calls, { status: 200 });
}
