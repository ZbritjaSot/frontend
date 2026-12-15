import type { Metadata } from "next";
import { AdminManagers } from "@/features/managers/AdminManagers";
import { RequirePermission } from "@/features/auth/RequirePermission";
import { PageWidth } from "@/components/chrome/PageWidth";

export const metadata: Metadata = {
  title: "Menaxherët",
  robots: { index: false, follow: false },
};

export default function AdminManagersPage() {
  return (
    <PageWidth variant="list">
      <RequirePermission permission="managers.manage">
        <AdminManagers />
      </RequirePermission>
    </PageWidth>
  );
}
