"use client";

import { NotificationBell } from "@/features/notifications/NotificationBell";
import { DashboardIcon, DescriptionOutlinedIcon, LocalOfferIcon, PendingActionsIcon, PersonOutlinedIcon, StoreIcon } from "@/components/ui/icons";
import type { ReactNode } from "react";
import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/chrome/DashboardShell";
import { hasRole } from "@/features/auth/api";
import { useMe } from "@/hooks/useAuth";
import { usePendingOfferCount } from "@/hooks/useBizOffers";
import { useManagerReview } from "@/hooks/useManagerReview";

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

const managerNav: DashboardNavItem[] = [
  {
    href: "/biz",
    label: "Në pritje",
    icon: <PendingActionsIcon fontSize="small" />,
  },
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
    href: "/biz/shops",
    label: "Dyqanet",
    icon: <StoreIcon fontSize="small" />,
    group: "Llogaria",
  },
  {
    href: "/biz/profile",
    label: "Profili",
    icon: <PersonOutlinedIcon fontSize="small" />,
    group: "Llogaria",
  },
];

export function BizDashboardShell({ children }: { children: ReactNode }) {
  const { data: user } = useMe();
  const manager = !!user && hasRole(user, "manager");
  const { data: pendingFlyers = 0 } = usePendingOfferCount(!manager, "flyers");
  const { data: pendingOffers = 0 } = usePendingOfferCount(!manager, "offers");
  const review = useManagerReview(1, manager);
  const reviewFlyers = useManagerReview(1, manager, "pending", "", "flyers");
  const reviewOffers = useManagerReview(1, manager, "pending", "", "offers");

  const identity = user
    ? { name: user.name?.trim() || user.email, roleLabel: manager ? "Menaxher" : "Biznes" }
    : undefined;

  if (manager) {
    const waiting = review.data?.meta?.total ?? review.data?.data.length ?? 0;
    const flyerWaiting =
      reviewFlyers.data?.meta?.total ?? reviewFlyers.data?.data.length ?? 0;
    const offerWaiting =
      reviewOffers.data?.meta?.total ?? reviewOffers.data?.data.length ?? 0;
    const nav = managerNav.map((item) => {
      if (item.href === "/biz") {
        return {
          ...item,
          badge: waiting,
          badgeTone: "pending" as const,
          badgeLabel: `${waiting} në pritje`,
        };
      }
      if (item.href === "/biz/flyers") {
        return {
          ...item,
          badge: flyerWaiting,
          badgeTone: "pending" as const,
        };
      }
      if (item.href === "/biz/offers") {
        return {
          ...item,
          badge: offerWaiting,
          badgeTone: "pending" as const,
        };
      }
      return item;
    });

    return (
      <DashboardShell
        area="biz"
        label="Menaxher"
        nav={nav}
        showLogout
        headerAction={<NotificationBell settingsHref="/biz/profile" />}
        identity={identity}
        // ManagerShopSwitcher is built but hidden: no manager screen reads the acting shop yet (see UX-037).
        // Re-enable with identityExtra={<ManagerShopSwitcher />} once one does.
      >
        {children}
      </DashboardShell>
    );
  }

  const nav = shopNav.map((item) => {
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
      nav={nav}
      showLogout
      headerAction={<NotificationBell settingsHref="/biz/profile?tab=njoftimet" />}
      // The identity block already shows the business name; no separate "Dyqani aktiv" row.
      identity={identity}
    >
      {children}
    </DashboardShell>
  );
}
