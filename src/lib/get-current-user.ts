// src/lib/get-current-user.ts
import { cache } from "react";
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

// ─────────────────────────────────────────────────────────────
// TEMPORARY MOCK — token/auth abhi backend team ne set nahi kiya.
// Filhal hardcoded org-manager return kar rahe hain taaki
// dashboard + sidebar us role ke hisaab se banaya ja sake.
//
// Jab token ready ho jaye, sirf is function ke ANDAR ka logic
// badlega (verifyToken + prisma query). page.tsx / layout.tsx
// ko chhoona nahi padega — wo bas getCurrentUser() call karte rahenge.
// ─────────────────────────────────────────────────────────────
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  // 👇 Yahi ek jagah role change karke doosre roles bhi test kar sakte ho
  //    ("platform-admin" / "company-manager" / "employee")
  return {
    id: "6a4f8eee383c6c3ef1536561",
    name: "Gaurav",
    email: "gauravahlawat11f20@gmail.com",
    role: "org-manager",
    organization: {
      id: "6a4f8eee383c6c3ef1536560",
      name: "AvireXon Technologies",
    },
  };
});
 // filhal ke liye mock return hoga !! done baad me karenge chagen !! 
