"use client";

import type { ReactNode } from "react";
import { Spinner } from "@/components/ui/Spinner";
import { useMe } from "@/hooks/useAuth";
import { hasPermission, type AdminPermission } from "@/lib/permissions";

/** Page-level UI guard. The API already refuses the call; this avoids a dead screen. */
export function RequirePermission({
  permission,
  children,
}: {
  permission: AdminPermission;
  children: ReactNode;
}) {
  const { data: user, isLoading } = useMe();

  if (isLoading) {
    return <Spinner label="Duke kontrolluar qasjen" />;
  }

  if (!hasPermission(user, permission)) {
    return (
      <p role="alert" className="m-0 p-6 text-sm text-muted">
        Nuk keni leje për këtë faqe.
      </p>
    );
  }

  return children;
}
