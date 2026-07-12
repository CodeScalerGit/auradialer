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

export async function POST(req: NextRequest) {
    const { requester, error } = await getRequester();

    if (error) return error;

    const { name, phoneNumber, email, metadata } = await req.json();

    if (!phoneNumber) {
        return NextResponse.json(
            { error: "phoneNumber is required" },
            { status: 400 }
        );
    }

    if (!requester!.organizationId || !requester!.companyId) {
        return NextResponse.json(
            { error: "user is not linked to a company" },
            { status: 400 }
        );
    }

    const contact = await prisma.contact.create({
        data: {
            name,
            phoneNumber,
            email,
            metadata,
            organizationId: requester!.organizationId,
            companyId: requester!.companyId,
        },
    });

    return NextResponse.json(contact, { status: 201 });
}

export async function GET() {
    const { requester, error } = await getRequester();

    if (error) return error;

    const contacts = await prisma.contact.findMany({
        where: {
            ...getScopeWhere(requester!),
            deletedAt: null,
        },
        orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(contacts, { status: 200 });
}