// Shared helper: builds a Prisma `where` filter so a user only ever sees
// data belonging to their own organization/company.
// Used across Contact, ContactGroup, and similar company-scoped resources.
type ScopedUser = {
    role: { name: string };
    organizationId: string | null;
    companyId: string | null;
};

export function getScopeWhere(user: ScopedUser): Record<string, unknown> {
    if (user.role.name === "PLATFORM_ADMIN") {
        // Platform admin isn't tied to one org/company, sees everything
        return {};
    }

    if (user.role.name === "ORG_MANAGER") {
        return { organizationId: user.organizationId };
    }

    // COMPANY_MANAGER and EMPLOYEE are scoped to their exact company
    return {
        organizationId: user.organizationId,
        companyId: user.companyId,
    };
}