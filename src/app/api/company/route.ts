import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSession } from "@/lib/auth"

export async function POST(req: NextRequest) {
    const session = await getSession();

    if (session === null) {
        return NextResponse.json({ error: "not logged in" }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
        where: { id: session.userId },
        include: { role: true }
    })

    if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    if (user.role.name !== "ORG_MANAGER") {
        return NextResponse.json({ error: "not allowed" }, { status: 403 })
    }

    const { name } = await req.json();

    if (!name) {
        return NextResponse.json({ error: "no name" }, { status: 400 })
    }

    if (!user.organizationId) {
        return NextResponse.json({ error: "no organizationId" }, { status: 400 })
    }

    const existingCompany = await prisma.company.findFirst({
        where: {
            name: name,
            organizationId: user.organizationId
        }
    })

    if (existingCompany) {
        return NextResponse.json({ error: "Company already exists in this organizaiton" }, { status: 400 })
    }

    const createdCompany = await prisma.company.create({
        data: {
            name,
            createdById: user.id,
            organizationId: user.organizationId
        }
    })

    return NextResponse.json({ message: "Company created successfully", data: createdCompany }, { status: 201 })
}
