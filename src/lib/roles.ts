export const allowedCreations: Record<string, string> = {
    PLATFORM_ADMIN: "ORG_MANAGER",
    ORG_MANAGER: "COMPANY_MANAGER",
    COMPANY_MANAGER: "EMPLOYEE",
};

type ScopedUser = {
    role: { name: string };
    organizationId: string | null;
    companyId: string | null;
};

export function canManage(manager: ScopedUser, target: ScopedUser): boolean {
    if (allowedCreations[manager.role.name] !== target.role.name) {
        return false;
    }

    if (manager.role.name === "ORG_MANAGER") {
        return manager.organizationId === target.organizationId;
    }

    if (manager.role.name === "COMPANY_MANAGER") {
        return (
            manager.organizationId === target.organizationId &&
            manager.companyId === target.companyId
        );
    }

    return true;
}