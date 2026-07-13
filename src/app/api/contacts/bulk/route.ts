import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
    const session = await getSession();

    if (session === null) {
        return NextResponse.json({ error: "not logged in" }, { status: 401 });
    }

    const requester = await prisma.user.findFirst({
        where: { id: session.userId, deletedAt: null },
        include: { role: true },
    });

    if (!requester) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (!requester.organizationId || !requester.companyId) {
        return NextResponse.json(
            { error: "user is not linked to a company" },
            { status: 400 }
        );
    }

    const organizationId = requester.organizationId;
    const companyId = requester.companyId;

    const { contacts } = await req.json();

    if (!Array.isArray(contacts) || contacts.length === 0) {
        return NextResponse.json(
            { error: "contacts must be a non-empty array" },
            { status: 400 }
        );
    }

    const validContacts = contacts.filter((c) => c && c.phoneNumber);
    const skippedCount = contacts.length - validContacts.length;

    const seenContactKeys = new Set<string>();
    const dedupedContacts = validContacts.filter((c) => {
        const phoneNumber = String(c.phoneNumber).trim().toLowerCase();
        const key = `${organizationId}:${companyId}:${phoneNumber}`;

        if (seenContactKeys.has(key)) {
            return false;
        }

        seenContactKeys.add(key);
        return true;
    });

    const duplicateCount = validContacts.length - dedupedContacts.length;

    const data = dedupedContacts.map((c) => ({
        name: c.name,
        phoneNumber: String(c.phoneNumber).trim(),
        email: c.email,
        metadata: c.metadata,
        organizationId,
        companyId,
    }));

    const result = await prisma.contact.createMany({
        data,
    });

    return NextResponse.json(
        {
            message: `${result.count} contacts imported`,
            imported: result.count,
            skipped: skippedCount + duplicateCount + (dedupedContacts.length - result.count),
        },
        { status: 201 }
    );
}