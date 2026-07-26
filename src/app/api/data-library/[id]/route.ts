import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getScopeWhere } from "@/lib/scope";

const itemSelect = {
    id: true,
    name: true,
    content: true,
    metaData: true,
    type: { select: { id: true, name: true } },
    agent: { select: { id: true, name: true } },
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

    const item = await prisma.dataLibraryItem.findFirst({
        where: { id, ...getScopeWhere(requester!) },
        select: itemSelect,
    });

    if (!item) {
        return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    return NextResponse.json(item, { status: 200 });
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

    const existing = await prisma.dataLibraryItem.findFirst({
        where: { id, ...getScopeWhere(requester!) },
        select: { id: true },
    });

    if (!existing) {
        return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    const { name, typeId, content, metaData, agentId } = await req.json();

    const updated = await prisma.dataLibraryItem.update({
        where: { id },
        data: {
            ...(name && { name }),
            ...(typeId && { typeId }),
            ...(content !== undefined && { content }),
            ...(metaData !== undefined && { metaData }),
            ...(agentId !== undefined && { agentId }),
        },
        select: itemSelect,
    });

    return NextResponse.json(
        { message: "Item updated successfully", data: updated },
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

    const existing = await prisma.dataLibraryItem.findFirst({
        where: { id, ...getScopeWhere(requester!) },
        select: { id: true },
    });

    if (!existing) {
        return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    await prisma.dataLibraryItem.delete({ where: { id } });

    return NextResponse.json({ message: "Item deleted successfully" }, { status: 200 });
}
