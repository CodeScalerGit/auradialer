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

export async function POST(req: NextRequest) {
    const { requester, error } = await getRequester();
    if (error) return error;

    if (!["PLATFORM_ADMIN", "ORG_MANAGER", "COMPANY_MANAGER"].includes(requester!.role.name)) {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    if (!requester!.organizationId) {
        return NextResponse.json({ error: "User has no organization" }, { status: 400 });
    }

    const { name, typeId, content, metaData, agentId, companyId } = await req.json();

    if (!name || !typeId) {
        return NextResponse.json({ error: "name and typeId are required" }, { status: 400 });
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

    const item = await prisma.dataLibraryItem.create({
        data: {
            name,
            typeId,
            content,
            metaData,
            agentId,
            organizationId: requester!.organizationId,
            companyId: targetCompanyId,
        },
        select: itemSelect,
    });

    return NextResponse.json(
        { message: "Data library item created successfully", data: item },
        { status: 201 }
    );
}

export async function GET() {
    const { requester, error } = await getRequester();
    if (error) return error;

    const items = await prisma.dataLibraryItem.findMany({
        where: getScopeWhere(requester!),
        select: itemSelect,
        orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(items, { status: 200 });
}
