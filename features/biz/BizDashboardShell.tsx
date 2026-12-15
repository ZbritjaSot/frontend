"use client";

import { NotificationBell } from "@/features/notifications/NotificationBell";
import { DashboardIcon, DescriptionOutlinedIcon, LocalOfferIcon, StoreIcon } from "@/components/ui/icons";
import type { ReactNode } from "react";
import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/chrome/DashboardShell";
import { hasRole } from "@/features/auth/api";
import { ManagerShopGate, ManagerShopSwitcher } from "@/features/biz/ShopSwitcher";
import { useMe } from "@/hooks/useAuth";
import { usePendingOfferCount } from "@/hooks/useBizOffers";

const shopNav: DashboardNavItem[] = [
  { href: "/biz", label: "Paneli", icon: <DashboardIcon fontSize="small" /> },
  {
    href: "/biz/flyers",
    label: "Fletushkat",
    icon: <DescriptionOutlinedIcon fontSize="small" />,
    group: "Përmbajtja",
  },
  {
    href: "/biz/offers",
    label: "Ofertat",
    icon: <LocalOfferIcon fontSize="small" />,
    group: "Përmbajtja",
  },
  {
    href: "/biz/profile",
    label: "Profili",
    icon: <StoreIcon fontSize="small" />,
    group: "Llogaria",
  },
];

const managerNav: DashboardNavItem[] = shopNav.filter((item) => item.href !== "/biz/profile").concat({
  href: "/biz/profile",
  label: "Profili",
  icon: <StoreIcon fontSize="small" />,
  group: "Llogaria",
});

export function BizDashboardShell({ children }: { children: ReactNode }) {
  const { data: user } = useMe();
  const manager = !!user && hasRole(user, "manager");
  const { data: pendingFlyers = 0 } = usePendingOfferCount(!manager, "flyers");
  const { data: pendingOffers = 0 } = usePendingOfferCount(!manager, "offers");

  const identity = user
    ? { name: user.name?.trim() || user.email, roleLabel: manager ? "Menaxher" : "Biznes" }
    : undefined;

  const nav = (manager ? managerNav : shopNav).map((item) => {
    if (item.href === "/biz/flyers") {
      return {
        ...item,
        badge: pendingFlyers,
        badgeTone: "pending" as const,
        badgeLabel: `${pendingFlyers} në pritje`,
      };
    }
    if (item.href === "/biz/offers") {
      return {
        ...item,
        badge: pendingOffers,
        badgeTone: "pending" as const,
        badgeLabel: `${pendingOffers} në pritje`,
      };
    }
    return item;
  });

  return (
    <DashboardShell
      area="biz"
      label={manager ? "Menaxher" : undefined}
      nav={nav}
      showLogout
      headerAction={<NotificationBell settingsHref="/biz/profile?tab=njoftimet" />}
      // The identity block already shows the business name; no separate "Dyqani aktiv" row.
      identity={identity}
      identityExtra={manager ? <ManagerShopSwitcher /> : undefined}
    >
      {manager ? <ManagerShopGate>{children}</ManagerShopGate> : children}
    </DashboardShell>
  );
}
