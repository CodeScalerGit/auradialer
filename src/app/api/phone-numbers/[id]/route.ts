import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getScopeWhere } from "@/lib/scope";

const phoneNumberSelect = {
    id: true,
    number: true,
    countryCode: true,
    type: { select: { id: true, name: true } },
    status: { select: { id: true, name: true } },
    assignedAgent: { select: { id: true, name: true } },
    organizationId: true,
    companyId: true,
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

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { requester, error } = await getRequester();
    if (error) return error;

    const phoneNumber = await prisma.phoneNumber.findFirst({
        where: { id, ...getScopeWhere(requester!) },
        select: phoneNumberSelect,
    });

    if (!phoneNumber) {
        return NextResponse.json({ error: "Phone number not found" }, { status: 404 });
    }

    return NextResponse.json(phoneNumber, { status: 200 });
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

    const existing = await prisma.phoneNumber.findFirst({
        where: { id, ...getScopeWhere(requester!) },
    });

    if (!existing) {
        return NextResponse.json({ error: "Phone number not found" }, { status: 404 });
    }

    const { statusId, assignedAgentId, countryCode } = await req.json();

    // Verify agent belongs to same scope before assigning
    if (assignedAgentId) {
        const agent = await prisma.agent.findFirst({
            where: {
                id: assignedAgentId,
                organizationId: existing.organizationId,
                companyId: existing.companyId,
                deletedAt: null,
            },
        });
        if (!agent) {
            return NextResponse.json({ error: "Agent not found" }, { status: 404 });
        }
    }

    const updated = await prisma.phoneNumber.update({
        where: { id },
        data: {
            ...(statusId && { statusId }),
            ...(assignedAgentId !== undefined && { assignedAgentId }),
            ...(countryCode !== undefined && { countryCode }),
        },
        select: phoneNumberSelect,
    });

    return NextResponse.json(
        { message: "Phone number updated successfully", data: updated },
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

    if (!["PLATFORM_ADMIN", "ORG_MANAGER", "COMPANY_MANAGER"].includes(requester!.role.name)) {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    const existing = await prisma.phoneNumber.findFirst({
        where: { id, ...getScopeWhere(requester!) },
    });

    if (!existing) {
        return NextResponse.json({ error: "Phone number not found" }, { status: 404 });
    }

    await prisma.phoneNumber.delete({ where: { id } });

    return NextResponse.json({ message: "Phone number deleted successfully" }, { status: 200 });
}
