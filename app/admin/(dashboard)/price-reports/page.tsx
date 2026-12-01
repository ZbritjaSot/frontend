import type { Metadata } from "next";
import { AdminPriceReports } from "@/features/admin/AdminPriceReports";
import { PageWidth } from "@/components/chrome/PageWidth";

export const metadata: Metadata = {
  title: "Raportimet e çmimeve",
  robots: { index: false, follow: false },
};

export default function AdminPriceReportsPage() {
  return <PageWidth variant="list"><AdminPriceReports /></PageWidth>;
}
