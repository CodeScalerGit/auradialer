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
    initiatorId: true,
    inboundCallFrom: true,
    scheduledAt: true,
    initiatedAt: true,
    endedAt: true,
    organizationId: true,
    companyId: true,
    isRepeated: true,
    parentCallId: true,
    callRecord: true,
    createdAt: true,
    updatedAt: true,
};

type ScopedUser = {
    id: string;
    role: { name: string };
    organizationId: string | null;
    companyId: string | null;
};

type ScopedCall = {
    organizationId: string;
    companyId: string;
    initiatorId: string | null;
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

function canAccessCall(user: ScopedUser, call: ScopedCall): boolean {
    if (user.role.name === "PLATFORM_ADMIN") return true;
    if (user.role.name === "ORG_MANAGER") return user.organizationId === call.organizationId;
    if (user.role.name === "COMPANY_MANAGER") {
        return (
            user.organizationId === call.organizationId &&
            user.companyId === call.companyId
        );
    }
    if (user.role.name === "EMPLOYEE") {
        return (
            user.organizationId === call.organizationId &&
            user.companyId === call.companyId &&
            user.id === call.initiatorId
        );
    }
    return false;
}

function canModifyCall(user: ScopedUser, call: ScopedCall): boolean {
    if (user.role.name === "PLATFORM_ADMIN" || user.role.name === "ORG_MANAGER") {
        return canAccessCall(user, call);
    }
    if (user.role.name === "COMPANY_MANAGER") {
        return (
            user.organizationId === call.organizationId &&
            user.companyId === call.companyId
        );
    }
    if (user.role.name === "EMPLOYEE") {
        return (
            user.organizationId === call.organizationId &&
            user.companyId === call.companyId &&
            user.id === call.initiatorId
        );
    }
    return false;
}

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { requester, error } = await getRequester();
    if (error) return error;

    const call = await prisma.call.findUnique({
        where: { id, deletedAt: null },
        select: callSelect,
    });

    if (!call) {
        return NextResponse.json({ error: "Call not found" }, { status: 404 });
    }

    if (!canAccessCall(requester!, call)) {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    return NextResponse.json(call, { status: 200 });
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { requester, error } = await getRequester();
    if (error) return error;

    const call = await prisma.call.findUnique({
        where: { id, deletedAt: null },
        select: { id: true, organizationId: true, companyId: true, initiatorId: true },
    });

    if (!call) {
        return NextResponse.json({ error: "Call not found" }, { status: 404 });
    }

    if (!canModifyCall(requester!, call)) {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    const { statusId, initiatedAt, endedAt, scheduledAt } = await req.json();

    if (!statusId && !initiatedAt && !endedAt && !scheduledAt) {
        return NextResponse.json(
            { error: "at least one of statusId, initiatedAt, endedAt, or scheduledAt is required" },
            { status: 400 }
        );
    }

    const updated = await prisma.call.update({
        where: { id },
        data: {
            ...(statusId && { statusId }),
            ...(initiatedAt && { initiatedAt: new Date(initiatedAt) }),
            ...(endedAt && { endedAt: new Date(endedAt) }),
            ...(scheduledAt && { scheduledAt: new Date(scheduledAt) }),
        },
        select: callSelect,
    });

    return NextResponse.json(
        { message: "Call updated successfully", data: updated },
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

    const call = await prisma.call.findUnique({
        where: { id, deletedAt: null },
        select: { id: true, organizationId: true, companyId: true, initiatorId: true },
    });

    if (!call) {
        return NextResponse.json({ error: "Call not found" }, { status: 404 });
    }

    if (!canModifyCall(requester!, call)) {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    await prisma.call.update({
        where: { id },
        data: { deletedAt: new Date() },
    });

    return NextResponse.json({ message: "Call deleted successfully" }, { status: 200 });
}
