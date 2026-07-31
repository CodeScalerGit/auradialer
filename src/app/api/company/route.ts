import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const companySelect = {
    id: true,
    name: true,
    organizationId: true,
    createdById: true,
    createdAt: true,
    updatedAt: true,
    _count: { select: { users: true, agents: true } },
};

async function getRequester() {
    const session = await getSession();

    if (session === null) {
        return { error: NextResponse.json({ error: "not logged in" }, { status: 401 }) };
    }

    const requester = await prisma.user.findFirst({
        where: {
            id: session.userId,
            OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }],
        },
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

    if (!["PLATFORM_ADMIN", "ORG_MANAGER"].includes(requester!.role.name)) {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    const { name, organizationId } = await req.json();

    if (!name) {
        return NextResponse.json({ error: "name is required" }, { status: 400 });
    }

    let targetOrgId: string;

    if (requester!.role.name === "PLATFORM_ADMIN") {
        if (!organizationId) {
            return NextResponse.json({ error: "organizationId is required" }, { status: 400 });
        }
        const org = await prisma.organization.findUnique({ where: { id: organizationId } });
        if (!org) {
            return NextResponse.json({ error: "Organization not found" }, { status: 404 });
        }
        targetOrgId = organizationId;
    } else {
        if (!requester!.organizationId) {
            return NextResponse.json({ error: "User has no organization" }, { status: 400 });
        }
        targetOrgId = requester!.organizationId;
    }

    const existing = await prisma.company.findFirst({
        where: { name, organizationId: targetOrgId },
    });

    if (existing) {
        return NextResponse.json({ error: "Company already exists in this organization" }, { status: 400 });
    }

    const company = await prisma.company.create({
        data: { name, createdById: requester!.id, organizationId: targetOrgId },
        select: companySelect,
    });

    return NextResponse.json({ message: "Company created successfully", data: company }, { status: 201 });
}

export async function GET() {
    const { requester, error } = await getRequester();
    if (error) return error;

    let where: Record<string, unknown> = {};

    if (requester!.role.name === "PLATFORM_ADMIN") {
        // sees all
    } else if (requester!.role.name === "ORG_MANAGER") {
        where.organizationId = requester!.organizationId;
    } else if (["COMPANY_MANAGER", "EMPLOYEE"].includes(requester!.role.name)) {
        where.id = requester!.companyId;
    } else {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    const companies = await prisma.company.findMany({
        where,
        select: companySelect,
        orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(companies, { status: 200 });
}