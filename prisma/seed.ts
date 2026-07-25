import { PrismaClient } from "@prisma/client"
const prisma = new PrismaClient();

async function upsertAll(
    model: { upsert: (args: { where: { name: string }; update: object; create: { name: string } }) => Promise<unknown> },
    names: string[]
) {
    for (const name of names) {
        await model.upsert({ where: { name }, update: {}, create: { name } });
    }
}

async function main() {
    await upsertAll(prisma.role, ["PLATFORM_ADMIN", "ORG_MANAGER", "COMPANY_MANAGER", "EMPLOYEE"]);

    await upsertAll(prisma.leadStatus, ["New", "Contacted", "Qualified", "Unqualified", "Follow-up", "Converted", "Lost"]);

    await upsertAll(prisma.agentType, ["Voice", "Chat", "WhatsApp", "Email", "SMS"]);

    await upsertAll(prisma.agentStatus, ["Active", "Inactive", "Draft", "Archived"]);

    await upsertAll(prisma.phoneNumberType, ["Local", "Toll-Free", "Mobile", "International"]);

    await upsertAll(prisma.phoneNumberStatus, ["Available", "Assigned", "Suspended", "Released"]);

    await upsertAll(prisma.callStatus, ["Scheduled", "In Progress", "Completed", "Failed", "Cancelled", "No Answer", "Busy"]);

    await upsertAll(prisma.callType, ["Outbound", "Inbound", "Bulk"]);

    await upsertAll(prisma.callDisposition, ["Answered", "Voicemail", "No Answer", "Busy", "Failed", "Declined"]);

    await upsertAll(prisma.analysisStatus, ["Pending", "Processing", "Completed", "Failed"]);

    await upsertAll(prisma.callOutcome, [
        "Sale Completed",
        "Follow-up Required",
        "Not Interested",
        "Callback Scheduled",
        "Wrong Number",
        "Do Not Call",
        "Voicemail Left",
    ]);

    await upsertAll(prisma.channelType, ["Voice", "Chat", "WhatsApp", "Email", "SMS"]);

    await upsertAll(prisma.conversationStatus, ["Active", "Completed", "Abandoned", "Transferred"]);

    await upsertAll(prisma.senderType, ["Agent", "Human", "System"]);

    await upsertAll(prisma.deliveryStatus, ["Sent", "Delivered", "Read", "Failed"]);

    await upsertAll(prisma.dataLibraryType, ["Script", "FAQ", "Knowledge Base", "Objection Handler", "Product Info", "Compliance"]);

    console.log("Seeded successfully");
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
