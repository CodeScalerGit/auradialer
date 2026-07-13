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

    if (!requester!.organizationId || !requester!.companyId) {
        return NextResponse.json(
            { error: "user is not linked to a company" },
            { status: 400 }
        );
    }

    const { name, description } = await req.json();

    if (!name) {
        return NextResponse.json({ error: "name is required" }, { status: 400 });
    }

    const existing = await prisma.contactGroup.findUnique({ where: { name } });

    if (existing) {
        return NextResponse.json(
            { error: "a group with this name already exists" },
            { status: 400 }
        );
    }

    const group = await prisma.contactGroup.create({
        data: {
            name,
            description,
            organizationId: requester!.organizationId,
            companyId: requester!.companyId,
        },
    });

    return NextResponse.json(group, { status: 201 });
}

export async function GET() {
    const { requester, error } = await getRequester();

    if (error) return error;

    const groups = await prisma.contactGroup.findMany({
        where: {
            ...getScopeWhere(requester!),
            deletedAt: null,
        },
        orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(groups, { status: 200 });
}