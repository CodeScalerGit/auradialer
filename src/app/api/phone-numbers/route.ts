import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getScopeWhere } from "@/lib/scope";

const phoneNumberSelect = {
    id: true,
    number: true,
    countryCode: true,
    type: { select: { id: true, name: true } },
    status: { select: { id: true, name: true } },
    assignedAgent: { select: { id: true, name: true } },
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

    const { number, countryCode, typeId, statusId, companyId } = await req.json();

    if (!number || !typeId || !statusId) {
        return NextResponse.json(
            { error: "number, typeId, and statusId are required" },
            { status: 400 }
        );
    }

    const existing = await prisma.phoneNumber.findUnique({ where: { number } });
    if (existing) {
        return NextResponse.json({ error: "Phone number already exists" }, { status: 400 });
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

    const phoneNumber = await prisma.phoneNumber.create({
        data: {
            number,
            countryCode,
            typeId,
            statusId,
            organizationId: requester!.organizationId,
            companyId: targetCompanyId,
        },
        select: phoneNumberSelect,
    });

    return NextResponse.json(
        { message: "Phone number created successfully", data: phoneNumber },
        { status: 201 }
    );
}

export async function GET() {
    const { requester, error } = await getRequester();
    if (error) return error;

    const phoneNumbers = await prisma.phoneNumber.findMany({
        where: getScopeWhere(requester!),
        select: phoneNumberSelect,
        orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(phoneNumbers, { status: 200 });
}
