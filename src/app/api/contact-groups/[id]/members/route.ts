import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getScopeWhere } from "@/lib/scope";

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

// Confirms the group exists, isn't deleted, and belongs to the requester's scope.
async function getGroupInScope(groupId: string, requester: any) {
    return prisma.contactGroup.findFirst({
        where: { id: groupId, deletedAt: null, ...getScopeWhere(requester) },
    });
}

// GET /api/contact-groups/[id]/members — list contacts inside this group
export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { requester, error } = await getRequester();

    if (error) return error;

    const group = await getGroupInScope(id, requester!);

    if (!group) {
        return NextResponse.json({ error: "group not found" }, { status: 404 });
    }

    const memberships = await prisma.contactGroupMembership.findMany({
        where: { contactGroupId: id, contact: { deletedAt: null } },
        include: { contact: true },
        orderBy: { assignedAt: "desc" },
    });

    const contacts = memberships.map((m) => m.contact);

    return NextResponse.json(contacts, { status: 200 });
}

// POST /api/contact-groups/[id]/members — body: { contactId }
export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { requester, error } = await getRequester();

    if (error) return error;

    const group = await getGroupInScope(id, requester!);

    if (!group) {
        return NextResponse.json({ error: "group not found" }, { status: 404 });
    }

    const { contactId } = await req.json();

    if (!contactId) {
        return NextResponse.json({ error: "contactId is required" }, { status: 400 });
    }

    const contact = await prisma.contact.findFirst({
        where: { id: contactId, deletedAt: null, ...getScopeWhere(requester!) },
    });

    if (!contact) {
        return NextResponse.json({ error: "contact not found" }, { status: 404 });
    }

    const existingMembership = await prisma.contactGroupMembership.findFirst({
        where: { contactId, contactGroupId: id },
    });

    if (existingMembership) {
        return NextResponse.json(
            { error: "contact is already in this group" },
            { status: 400 }
        );
    }

    const membership = await prisma.contactGroupMembership.create({
        data: { contactId, contactGroupId: id },
    });

    return NextResponse.json(membership, { status: 201 });
}

// DELETE /api/contact-groups/[id]/members — body: { contactId }
// This is a real, hard delete — it only removes the link between the contact
// and the group. The contact itself is untouched.
export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { requester, error } = await getRequester();

    if (error) return error;

    const group = await getGroupInScope(id, requester!);

    if (!group) {
        return NextResponse.json({ error: "group not found" }, { status: 404 });
    }

    const { contactId } = await req.json();

    if (!contactId) {
        return NextResponse.json({ error: "contactId is required" }, { status: 400 });
    }

    const membership = await prisma.contactGroupMembership.findFirst({
        where: { contactId, contactGroupId: id },
    });

    if (!membership) {
        return NextResponse.json(
            { error: "contact is not in this group" },
            { status: 404 }
        );
    }

    await prisma.contactGroupMembership.delete({ where: { id: membership.id } });

    return NextResponse.json(
        { message: "Contact removed from group successfully" },
        { status: 200 }
    );
}