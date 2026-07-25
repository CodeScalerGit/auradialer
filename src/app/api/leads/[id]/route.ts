import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getScopeWhere } from "@/lib/scope";

const leadSelect = {
    id: true,
    contactInfo: true,
    sourceChannel: true,
    notes: true,
    status: { select: { id: true, name: true } },
    agent: { select: { id: true, name: true } },
    sourceCall: { select: { id: true } },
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

    const lead = await prisma.lead.findFirst({
        where: { id, ...getScopeWhere(requester!) },
        select: leadSelect,
    });

    if (!lead) {
        return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    return NextResponse.json(lead, { status: 200 });
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { requester, error } = await getRequester();
    if (error) return error;

    const existing = await prisma.lead.findFirst({
        where: { id, ...getScopeWhere(requester!) },
    });

    if (!existing) {
        return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    const { contactInfo, statusId, sourceChannel, notes } = await req.json();

    const updated = await prisma.lead.update({
        where: { id },
        data: {
            ...(contactInfo !== undefined && { contactInfo }),
            ...(statusId && { statusId }),
            ...(sourceChannel !== undefined && { sourceChannel }),
            ...(notes !== undefined && { notes }),
        },
        select: leadSelect,
    });

    return NextResponse.json({ message: "Lead updated successfully", data: updated }, { status: 200 });
}

export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { requester, error } = await getRequester();
    if (error) return error;

    const existing = await prisma.lead.findFirst({
        where: { id, ...getScopeWhere(requester!) },
    });

    if (!existing) {
        return NextResponse.json({ error: "Lead not found" }, { status: 404 });
    }

    await prisma.lead.delete({ where: { id } });

    return NextResponse.json({ message: "Lead deleted successfully" }, { status: 200 });
}
