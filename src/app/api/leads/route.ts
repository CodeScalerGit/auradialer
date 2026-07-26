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

export async function POST(req: NextRequest) {
    const { requester, error } = await getRequester();
    if (error) return error;

    if (!requester!.organizationId || !requester!.companyId) {
        return NextResponse.json(
            { error: "User is not assigned to an organisation or company" },
            { status: 400 }
        );
    }

    const { contactInfo, statusId, sourceChannel, notes, agentId, sourceCallId } = await req.json();

    if (!contactInfo || !statusId) {
        return NextResponse.json(
            { error: "contactInfo and statusId are required" },
            { status: 400 }
        );
    }

    const lead = await prisma.lead.create({
        data: {
            organizationId: requester!.organizationId,
            companyId: requester!.companyId,
            contactInfo,
            statusId,
            sourceChannel,
            notes,
            agentId,
            sourceCallId,
        },
        select: leadSelect,
    });

    return NextResponse.json({ message: "Lead created successfully", data: lead }, { status: 201 });
}

export async function GET() {
    const { requester, error } = await getRequester();
    if (error) return error;

    const leads = await prisma.lead.findMany({
        where: getScopeWhere(requester!),
        select: leadSelect,
        orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(leads, { status: 200 });
}
