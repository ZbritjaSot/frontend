import type { Metadata } from "next";
import { AdminNotifications } from "@/features/admin/AdminNotifications";
import { PageWidth } from "@/components/chrome/PageWidth";

export const metadata: Metadata = {
  title: "Dërgo njoftime",
  robots: { index: false, follow: false },
};

export default function AdminNotificationsPage() {
  return <PageWidth variant="wide"><AdminNotifications /></PageWidth>;
}
