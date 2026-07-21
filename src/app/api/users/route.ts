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

    const { name , email, role, organizationId, companyId } = await req.json();

    // update this ... dont pass the org id .. 
    // get it from the userID !!! 

    // and would be better .. if we design the register platform admin sepreately !! 
    // yahan se toh nhi hoga !!! 

    // + there is role == org company manager !!! 
    // ==> then set company if null !! by default 
    // baad me assing kar denge !!! 

    // vaise user toh assing company id se hi homga .. uska koi issue nhi hai !!! 

    // when when i register ... org  manager i dont need .. 
    // company id too !!! 
    

    if (!email) {
        return NextResponse.json(
            { error: "email is required" },
            { status: 400 }
        );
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
        return NextResponse.json(
            { error: "invalid role" },
            { status: 400 }
        );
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
        targetCompanyId = user.companyId ?? undefined;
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
        deletedAt: null,
    };

    if (user.role.name === "ORG_MANAGER") {
        where.organizationId = user.organizationId;
    } else if (user.role.name === "COMPANY_MANAGER") {
        where.organizationId = user.organizationId;
        where.companyId = user.companyId;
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
