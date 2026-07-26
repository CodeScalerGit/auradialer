import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const lookupSelect = { id: true, name: true };

// GET /api/lookup — returns all reference/lookup table values in one request.
// Frontend uses this to populate dropdowns on app load.
export async function GET() {
    const session = await getSession();

    if (session === null) {
        return NextResponse.json({ error: "not logged in" }, { status: 401 });
    }

    const [
        roles,
        agentTypes,
        agentStatuses,
        phoneNumberTypes,
        phoneNumberStatuses,
        callStatuses,
        callTypes,
        callDispositions,
        callOutcomes,
        analysisStatuses,
        leadStatuses,
        channelTypes,
        conversationStatuses,
        senderTypes,
        deliveryStatuses,
        dataLibraryTypes,
    ] = await Promise.all([
        prisma.role.findMany({ select: lookupSelect, orderBy: { name: "asc" } }),
        prisma.agentType.findMany({ select: lookupSelect, orderBy: { name: "asc" } }),
        prisma.agentStatus.findMany({ select: lookupSelect, orderBy: { name: "asc" } }),
        prisma.phoneNumberType.findMany({ select: lookupSelect, orderBy: { name: "asc" } }),
        prisma.phoneNumberStatus.findMany({ select: lookupSelect, orderBy: { name: "asc" } }),
        prisma.callStatus.findMany({ select: lookupSelect, orderBy: { name: "asc" } }),
        prisma.callType.findMany({ select: lookupSelect, orderBy: { name: "asc" } }),
        prisma.callDisposition.findMany({ select: lookupSelect, orderBy: { name: "asc" } }),
        prisma.callOutcome.findMany({ select: lookupSelect, orderBy: { name: "asc" } }),
        prisma.analysisStatus.findMany({ select: lookupSelect, orderBy: { name: "asc" } }),
        prisma.leadStatus.findMany({ select: lookupSelect, orderBy: { name: "asc" } }),
        prisma.channelType.findMany({ select: lookupSelect, orderBy: { name: "asc" } }),
        prisma.conversationStatus.findMany({ select: lookupSelect, orderBy: { name: "asc" } }),
        prisma.senderType.findMany({ select: lookupSelect, orderBy: { name: "asc" } }),
        prisma.deliveryStatus.findMany({ select: lookupSelect, orderBy: { name: "asc" } }),
        prisma.dataLibraryType.findMany({ select: lookupSelect, orderBy: { name: "asc" } }),
    ]);

    return NextResponse.json({
        roles,
        agentTypes,
        agentStatuses,
        phoneNumberTypes,
        phoneNumberStatuses,
        callStatuses,
        callTypes,
        callDispositions,
        callOutcomes,
        analysisStatuses,
        leadStatuses,
        channelTypes,
        conversationStatuses,
        senderTypes,
        deliveryStatuses,
        dataLibraryTypes,
    });
}
