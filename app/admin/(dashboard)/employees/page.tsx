import type { Metadata } from "next";
import { AdminAccounts } from "@/features/admin/AdminAccounts";
import { RequirePermission } from "@/features/auth/RequirePermission";
import { PageWidth } from "@/components/chrome/PageWidth";

export const metadata: Metadata = {
  title: "Punonjësit",
  robots: { index: false, follow: false },
};

export default function AdminEmployeesPage() {
  return (
    <PageWidth variant="list">
      <RequirePermission permission="admins.manage">
        <AdminAccounts kind="employees" />
      </RequirePermission>
    </PageWidth>
  );
}
