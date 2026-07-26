import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const recordSelect = {
    id: true,
    callId: true,
    durationSeconds: true,
    cost: true,
    recordingUrl: true,
    transcriptText: true,
    disposition: { select: { id: true, name: true } },
    analysisStatus: { select: { id: true, name: true } },
    callOutcome: { select: { id: true, name: true } },
    cqsScore: true,
    cqsDescription: true,
    emotion: true,
    purchaseIntent: true,
    metadata: true,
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

async function getCallInScope(
    callId: string,
    requester: { id: string; role: { name: string }; organizationId: string | null; companyId: string | null }
) {
    const where: Record<string, unknown> = { id: callId, deletedAt: null };

    if (requester.role.name === "ORG_MANAGER") {
        where.organizationId = requester.organizationId;
    } else if (requester.role.name === "COMPANY_MANAGER") {
        where.organizationId = requester.organizationId;
        where.companyId = requester.companyId;
    } else if (requester.role.name === "EMPLOYEE") {
        where.organizationId = requester.organizationId;
        where.companyId = requester.companyId;
        where.initiatorId = requester.id;
    }

    return prisma.call.findFirst({ where, select: { id: true } });
}

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { requester, error } = await getRequester();
    if (error) return error;

    const call = await getCallInScope(id, requester!);
    if (!call) {
        return NextResponse.json({ error: "Call not found" }, { status: 404 });
    }

    const record = await prisma.callRecord.findUnique({
        where: { callId: id },
        select: recordSelect,
    });

    if (!record) {
        return NextResponse.json({ error: "Call record not found" }, { status: 404 });
    }

    return NextResponse.json(record, { status: 200 });
}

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

    const call = await getCallInScope(id, requester!);
    if (!call) {
        return NextResponse.json({ error: "Call not found" }, { status: 404 });
    }

    const existing = await prisma.callRecord.findUnique({ where: { callId: id } });
    if (existing) {
        return NextResponse.json(
            { error: "Call record already exists — use PATCH to update" },
            { status: 400 }
        );
    }

    const {
        durationSeconds,
        cost,
        recordingUrl,
        transcriptText,
        dispositionId,
        analysisStatusId,
        callOutcomeId,
        cqsScore,
        cqsDescription,
        emotion,
        purchaseIntent,
        metadata,
    } = await req.json();

    const record = await prisma.callRecord.create({
        data: {
            callId: id,
            durationSeconds,
            cost,
            recordingUrl,
            transcriptText,
            dispositionId,
            analysisStatusId,
            callOutcomeId,
            cqsScore,
            cqsDescription,
            emotion,
            purchaseIntent,
            metadata,
        },
        select: recordSelect,
    });

    return NextResponse.json(
        { message: "Call record created successfully", data: record },
        { status: 201 }
    );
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

    const call = await getCallInScope(id, requester!);
    if (!call) {
        return NextResponse.json({ error: "Call not found" }, { status: 404 });
    }

    const existing = await prisma.callRecord.findUnique({ where: { callId: id } });
    if (!existing) {
        return NextResponse.json({ error: "Call record not found" }, { status: 404 });
    }

    const body = await req.json();

    const allowedFields = [
        "durationSeconds",
        "cost",
        "recordingUrl",
        "transcriptText",
        "dispositionId",
        "analysisStatusId",
        "callOutcomeId",
        "cqsScore",
        "cqsDescription",
        "emotion",
        "purchaseIntent",
        "metadata",
    ];

    const data: Record<string, unknown> = {};
    for (const field of allowedFields) {
        if (field in body) data[field] = body[field];
    }

    if (Object.keys(data).length === 0) {
        return NextResponse.json({ error: "no valid fields provided" }, { status: 400 });
    }

    const updated = await prisma.callRecord.update({
        where: { callId: id },
        data,
        select: recordSelect,
    });

    return NextResponse.json(
        { message: "Call record updated successfully", data: updated },
        { status: 200 }
    );
}
