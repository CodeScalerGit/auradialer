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
        //temprorary data if no organization exists or if organization is null
        id: "temp-org-id",
        name: "ABC Organization",
      },
    };
  } catch {
    return null;
  }
});

// ─────────────────────────────────────────────────────────────
// TEMPORARY MOCK — token/auth abhi backend team ne set nahi kiya.
// Filhal hardcoded org-manager return kar rahe hain taaki
// dashboard + sidebar us role ke hisaab se banaya ja sake.
//
// Jab token ready ho jaye, sirf is function ke ANDAR ka logic
// badlega (verifyToken + prisma query). page.tsx / layout.tsx
// ko chhoona nahi padega — wo bas getCurrentUser() call karte rahenge.
// ─────────────────────────────────────────────────────────────
// export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
//   // 👇 Yahi ek jagah role change karke doosre roles bhi test kar sakte ho
//   //    ("platform-admin" / "company-manager" / "employee")
//   return {
//     id: "6a4f8eee383c6c3ef1536561",
//     name: "Gaurav",
//     email: "gauravahlawat11f20@gmail.com",
//     role: "org-manager",
//     organization: {
//       id: "6a4f8eee383c6c3ef1536560",
//       name: "AvireXon Technologies",
//     },
//   };
// });
// filhal ke liye mock return hoga !! done baad me karenge chagen !!
