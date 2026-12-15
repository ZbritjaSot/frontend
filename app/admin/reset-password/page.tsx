import { Suspense } from "react";
import type { Metadata } from "next";
import { ResetPasswordScreen } from "@/features/auth/ResetPasswordScreen";

export const metadata: Metadata = {
  title: "Fjalëkalim i ri · Administrator",
  robots: { index: false, follow: false },
};

export default function AdminResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordScreen area="admin" />
    </Suspense>
  );
}
