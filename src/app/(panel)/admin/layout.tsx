export const dynamic = "force-dynamic";

import type { ReactNode } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdminContext } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const { user } = await requireAdminContext();
  return <AdminShell email={user.email || "Admin desa"}>{children}</AdminShell>;
}

