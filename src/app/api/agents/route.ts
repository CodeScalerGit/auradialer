import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const agentSelect = {
    id: true,
    name: true,
    description: true,
    type: { select: { id: true, name: true } },
    status: { select: { id: true, name: true } },
    organizationId: true,
    companyId: true,
    createdById: true,
    createdAt: true,
    updatedAt: true,
};

export async function POST(req: NextRequest) {
    const session = await getSession();

    if (session === null) {
        return NextResponse.json({ error: "not logged in" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
        where: { id: session.userId },
        include: { role: true },
    });

    if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (!["ORG_MANAGER", "COMPANY_MANAGER"].includes(user.role.name)) {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    if (!user.organizationId) {
        return NextResponse.json({ error: "User has no organization" }, { status: 400 });
    }

    const { name, description, typeId, statusId, companyId } = await req.json();

    if (!name || !typeId || !statusId) {
        return NextResponse.json(
            { error: "name, typeId, and statusId are required" },
            { status: 400 }
        );
    }

    let targetCompanyId: string;

    if (user.role.name === "COMPANY_MANAGER") {
        if (!user.companyId) {
            return NextResponse.json({ error: "User has no company" }, { status: 400 });
        }
        targetCompanyId = user.companyId;
    } else {
        if (!companyId) {
            return NextResponse.json({ error: "companyId is required" }, { status: 400 });
        }
        const company = await prisma.company.findFirst({
            where: { id: companyId, organizationId: user.organizationId },
        });
        if (!company) {
            return NextResponse.json({ error: "Company not found" }, { status: 404 });
        }
        targetCompanyId = companyId;
    }

    const agent = await prisma.agent.create({
        data: {
            name,
            description,
            typeId,
            statusId,
            organizationId: user.organizationId,
            companyId: targetCompanyId,
            createdById: user.id,
        },
        select: agentSelect,
    });

    return NextResponse.json(
        { message: "Agent created successfully", data: agent },
        { status: 201 }
    );
}

export async function GET() {
    const session = await getSession();

    if (session === null) {
        return NextResponse.json({ error: "not logged in" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
        where: { id: session.userId },
        include: { role: true },
    });

    if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const where: Record<string, unknown> = {};

    if (user.role.name === "PLATFORM_ADMIN") {
        // no filter — sees all agents
    } else if (user.role.name === "ORG_MANAGER") {
        where.organizationId = user.organizationId;
    } else if (
        user.role.name === "COMPANY_MANAGER" ||
        user.role.name === "EMPLOYEE"
    ) {
        where.organizationId = user.organizationId;
        where.companyId = user.companyId;
    } else {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    const agents = await prisma.agent.findMany({
        where: { ...where, deletedAt: null },
        select: agentSelect,
        orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(agents, { status: 200 });
}
