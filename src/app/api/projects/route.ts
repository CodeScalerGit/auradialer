import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getScopeWhere } from "@/lib/scope";

const projectSelect = {
    id: true,
    name: true,
    description: true,
    organizationId: true,
    companyId: true,
    createdAt: true,
    updatedAt: true,
    _count: { select: { agents: true } },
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

    if (!["PLATFORM_ADMIN", "ORG_MANAGER", "COMPANY_MANAGER"].includes(requester!.role.name)) {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    if (!requester!.organizationId) {
        return NextResponse.json({ error: "User has no organization" }, { status: 400 });
    }

    const { name, description, companyId } = await req.json();

    if (!name) {
        return NextResponse.json({ error: "name is required" }, { status: 400 });
    }

    let targetCompanyId: string;

    if (requester!.role.name === "COMPANY_MANAGER") {
        if (!requester!.companyId) {
            return NextResponse.json({ error: "User has no company" }, { status: 400 });
        }
        targetCompanyId = requester!.companyId;
    } else {
        if (!companyId) {
            return NextResponse.json({ error: "companyId is required" }, { status: 400 });
        }
        const company = await prisma.company.findFirst({
            where: { id: companyId, organizationId: requester!.organizationId },
        });
        if (!company) {
            return NextResponse.json({ error: "Company not found" }, { status: 404 });
        }
        targetCompanyId = companyId;
    }

    const project = await prisma.project.create({
        data: {
            name,
            description,
            organizationId: requester!.organizationId,
            companyId: targetCompanyId,
        },
        select: projectSelect,
    });

    return NextResponse.json(
        { message: "Project created successfully", data: project },
        { status: 201 }
    );
}

export async function GET() {
    const { requester, error } = await getRequester();
    if (error) return error;

    const projects = await prisma.project.findMany({
        where: getScopeWhere(requester!),
        select: projectSelect,
        orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(projects, { status: 200 });
}
