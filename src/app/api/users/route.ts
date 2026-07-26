import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { findUserByEmail, getSession } from "@/lib/auth";
import { allowedCreations } from "@/lib/roles";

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

    const { name, email, role, organizationId, companyId } = await req.json();

    if (!email) {
        return NextResponse.json({ error: "email is required" }, { status: 400 });
    }

    if (allowedCreations[user.role.name] !== role) {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    const existingUser = await findUserByEmail(email);

    if (existingUser) {
        return NextResponse.json(
            { error: "user with this email already exists" },
            { status: 400 }
        );
    }

    const roleRecord = await prisma.role.findUnique({
        where: { name: role },
    });

    if (!roleRecord) {
        return NextResponse.json({ error: "invalid role" }, { status: 400 });
    }

    let targetOrgId: string | undefined;
    let targetCompanyId: string | undefined;

    if (user.role.name === "PLATFORM_ADMIN") {
        targetOrgId = organizationId;
    } else if (user.role.name === "ORG_MANAGER") {
        targetOrgId = user.organizationId ?? undefined;
        targetCompanyId = companyId;
    } else if (user.role.name === "COMPANY_MANAGER") {
        targetOrgId = user.organizationId ?? undefined;

        // company manager kai companies sambhal sakta hai (junction table).
        // employee jis company mein daala ja raha hai, wo manager ki hi honi chahiye.
        if (!companyId) {
            return NextResponse.json(
                { error: "companyId is required" },
                { status: 400 }
            );
        }

        const owns = await prisma.companyManagerAssignment.findUnique({
            where: {
                companyId_userId: { companyId, userId: user.id },
            },
        });

        if (!owns) {
            return NextResponse.json(
                { error: "you do not manage this company" },
                { status: 403 }
            );
        }

        targetCompanyId = companyId;
    }

    const newUser = await prisma.user.create({
        data: {
            email,
            name,
            roleId: roleRecord.id,
            organizationId: targetOrgId,
            companyId: targetCompanyId,
        } as any, // name is dropped !!
    });

    return NextResponse.json(newUser, { status: 201 });
}

// added: GET /api/users - list direct reports, scoped by org/compnay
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

    const managedRoleName = allowedCreations[user.role.name];

    if (!managedRoleName) {
        return NextResponse.json({ error: "not allowed" }, { status: 403 });
    }

    const where: Record<string, unknown> = {
        role: { name: managedRoleName },
        OR: [{ deletedAt: null }, { deletedAt: { isSet: false } }],
    };

    if (user.role.name === "ORG_MANAGER") {
        where.organizationId = user.organizationId;
    } else if (user.role.name === "COMPANY_MANAGER") {
        // manager ki saari companies junction table se
        const assignments = await prisma.companyManagerAssignment.findMany({
            where: { userId: user.id },
            select: { companyId: true },
        });
        where.organizationId = user.organizationId;
        where.companyId = { in: assignments.map((a) => a.companyId) };
    }

    const users = await prisma.user.findMany({
        where,
        select: {
            id: true,
            email: true,
            name: true,
            role: { select: { name: true } },
            organizationId: true,
            companyId: true,
            createdAt: true,
        },
        orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(users, { status: 200 });
}