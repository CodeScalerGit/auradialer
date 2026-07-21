// src/lib/get-current-user.ts
import { cache } from "react";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";
import type { Role } from "./types";

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  organization: {
    id: string;
    name: string;
  };
  company: {
    id: string;
    name: string;
  } | null;
}

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const token = (await cookies()).get("auth-token")?.value;

  if (!token) {
    return null;
  }

  try {
    const payload = verifyToken(token);

    const user = await prisma.user.findUnique({
      where: {
        id: payload.userId,
      },
      include: {
        role: true,
        organization: {
          select: {
            id: true,
            name: true,
          },
        },
        company: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!user) {
      return null;
    }

    return {
      id: user.id,
      name: user.name ?? "",
      email: user.email,
      role:
        user.role.name === "PLATFORM_ADMIN"
          ? "platform-admin"
          : user.role.name === "ORG_MANAGER"
            ? "org-manager"
            : user.role.name === "COMPANY_MANAGER"
              ? "company-manager"
              : "employee",
      organization: user.organization ?? {
        id: "temp-org-id",
        name: "ABC Organization",
      },
      company: user.company ?? null,
    };
  } catch {
    return null;
  }
});
