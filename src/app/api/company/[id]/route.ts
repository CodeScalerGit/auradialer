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
        where: { id: session.userId, deletedAt: null },
        include: { role: true },
    });

    if (!requester) {
        return { error: NextResponse.json({ error: "User not found" }, { status: 404 }) };
    }

    return { requester };
}

async function getCompanyInScope(id: string, requester: { role: { name: string }; organizationId: string | null }) {
    const where: Record<string, unknown> = { id };

    if (requester.role.name === "ORG_MANAGER") {
        where.organizationId = requester.organizationId;
    } else if (requester.role.name !== "PLATFORM_ADMIN") {
        return null;
    }

    return prisma.company.findFirst({ where, select: { id: true, organizationId: true } });
}

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { requester, error } = await getRequester();
    if (error) return error;

    if (!["PLATFORM_ADMIN", "ORG_MANAGER", "COMPANY_MANAGER", "EMPLOYEE"].includes(requester!.role.name)) {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    const company = await prisma.company.findFirst({
        where: { id },
        select: companySelect,
    });

    if (!company) {
        return NextResponse.json({ error: "Company not found" }, { status: 404 });
    }

    // Scope check — ORG_MANAGER can only see their own org's companies
    if (
        requester!.role.name === "ORG_MANAGER" &&
        company.organizationId !== requester!.organizationId
    ) {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    // COMPANY_MANAGER/EMPLOYEE can only see their own company
    if (
        ["COMPANY_MANAGER", "EMPLOYEE"].includes(requester!.role.name) &&
        id !== requester!.companyId
    ) {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    return NextResponse.json(company, { status: 200 });
}

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { requester, error } = await getRequester();
    if (error) return error;

    const company = await getCompanyInScope(id, requester!);
    if (!company) {
        return NextResponse.json({ error: "Company not found" }, { status: 404 });
    }

    const { name } = await req.json();
    if (!name) {
        return NextResponse.json({ error: "name is required" }, { status: 400 });
    }

    const updated = await prisma.company.update({
        where: { id },
        data: { name },
        select: companySelect,
    });

    return NextResponse.json({ message: "Company updated successfully", data: updated }, { status: 200 });
}

export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;
    const { requester, error } = await getRequester();
    if (error) return error;

    const company = await getCompanyInScope(id, requester!);
    if (!company) {
        return NextResponse.json({ error: "Company not found" }, { status: 404 });
    }

    await prisma.$transaction([
        prisma.user.updateMany({
            where: { companyId: id },
            data: { companyId: null },
        }),
        prisma.company.delete({ where: { id } }),
    ]);

    return NextResponse.json({ message: "Company deleted successfully" }, { status: 200 });
}
