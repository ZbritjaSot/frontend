"use client";

import { NotificationBell } from "@/features/notifications/NotificationBell";
import { AddOutlinedIcon, CategoryIcon, CollectionsOutlinedIcon, DashboardIcon, FlagOutlinedIcon, HistoryOutlinedIcon, HomeOutlinedIcon, MailOutlinedIcon, PaymentsIcon, SendOutlinedIcon, PendingActionsIcon, PlaceOutlinedIcon, PersonOutlinedIcon, StoreIcon } from "@/components/ui/icons";
import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/chrome/DashboardShell";
import { latestExpiredSubscriptions } from "@/features/admin/expiredSubscriptions";
import { fetchOpenPriceReportCount } from "@/features/admin/priceReportsApi";
import { usePendingOffers } from "@/hooks/useAdminOffers";
import { useMe } from "@/hooks/useAuth";
import { employeeMayOpen, hasPermission, isEmployeeUser, isSuperAdmin, type AdminPermission } from "@/lib/permissions";
import { useAdminSubscriptions } from "@/hooks/useAdminSubscriptions";

type AdminNavItem = DashboardNavItem & { permission?: AdminPermission };

const baseNav: AdminNavItem[] = [
  {
    href: "/admin",
    label: "Paneli",
    icon: <DashboardIcon fontSize="small" />,
  },
  {
    href: "/admin/offers",
    label: "Në pritje",
    icon: <PendingActionsIcon fontSize="small" />,
    group: "Moderimi",
  },
  {
    href: "/admin/price-reports",
    label: "Raportimet",
    icon: <FlagOutlinedIcon fontSize="small" />,
    group: "Moderimi",
  },
  {
    href: "/admin/audit",
    label: "Historiku",
    icon: <HistoryOutlinedIcon fontSize="small" />,
    group: "Moderimi",
  },
  {
    href: "/admin/businesses",
    label: "Bizneset",
    icon: <StoreIcon fontSize="small" />,
    group: "Katalogu",
  },
  {
    href: "/admin/categories",
    label: "Kategoritë",
    icon: <CategoryIcon fontSize="small" />,
    group: "Katalogu",
  },
  {
    href: "/admin/cities",
    label: "Qytetet",
    icon: <PlaceOutlinedIcon fontSize="small" />,
    group: "Katalogu",
  },
  {
    href: "/admin/gallery",
    label: "Galeria",
    icon: <CollectionsOutlinedIcon fontSize="small" />,
    group: "Katalogu",
  },
  {
    href: "/admin/create",
    label: "Shto përmbajtje",
    icon: <AddOutlinedIcon fontSize="small" />,
    group: "Katalogu",
  },
  {
    href: "/admin/home",
    label: "Kryefaqja",
    icon: <HomeOutlinedIcon fontSize="small" />,
    group: "Rritja",
  },
  {
    href: "/admin/newsletter",
    label: "Buletini",
    icon: <MailOutlinedIcon fontSize="small" />,
    group: "Rritja",
  },
  {
    href: "/admin/notifications",
    label: "Dërgo njoftime",
    icon: <SendOutlinedIcon fontSize="small" />,
    group: "Rritja",
  },
  {
    href: "/admin/subscriptions",
    label: "Abonimet",
    icon: <PaymentsIcon fontSize="small" />,
    group: "Rritja",
  },
  {
    href: "/admin/accounts",
    permission: "admins.manage",
    label: "Administratorët",
    icon: <PersonOutlinedIcon fontSize="small" />,
    group: "Llogaria",
  },
  {
    href: "/admin/managers",
    permission: "managers.manage",
    label: "Menaxherët",
    icon: <PersonOutlinedIcon fontSize="small" />,
    group: "Llogaria",
  },
  {
    href: "/admin/employees",
    permission: "admins.manage",
    label: "Staf",
    icon: <PersonOutlinedIcon fontSize="small" />,
    group: "Llogaria",
  },
  {
    href: "/admin/profile",
    label: "Profili",
    icon: <PersonOutlinedIcon fontSize="small" />,
    group: "Llogaria",
  },
];

export function AdminDashboardShell({ children }: { children: ReactNode }) {
  const { data: user } = useMe();
  const { data } = usePendingOffers();
  const employee = isEmployeeUser(user);
  // An employee has no subscriptions or reports; skip those calls so nothing 403s.
  const { data: subscriptions } = useAdminSubscriptions("", !employee);
  const pendingCount = data?.meta?.total ?? data?.data?.length ?? 0;
  const expiredCount = latestExpiredSubscriptions(subscriptions?.data ?? []).length;
  const { data: openReports = 0 } = useQuery({
    queryKey: ["admin", "price-reports", "summary"],
    queryFn: fetchOpenPriceReportCount,
    enabled: Boolean(user) && !employee,
  });

  const nav = baseNav
    .filter((item) => !employee || (item.href !== "/admin" && employeeMayOpen(item.href)))
    .filter((item) => !item.permission || hasPermission(user, item.permission))
    .map((item) => {
    if (item.href === "/admin/offers") {
      return { ...item, badge: pendingCount, badgeTone: "pending" as const };
    }
    if (item.href === "/admin/price-reports") {
      return { ...item, badge: openReports, badgeTone: "danger" as const };
    }
    if (item.href === "/admin/subscriptions") {
      return { ...item, badge: expiredCount, badgeTone: "danger" as const };
    }
    return item;
  });

  return (
    <DashboardShell
      area="admin"
      label={employee ? "Staf" : undefined}
      nav={nav}
      showLogout
      headerAction={<NotificationBell settingsHref="/admin/profile" />}
      identity={
        user ? { name: user.name?.trim() || user.email, roleLabel: isSuperAdmin(user) ? "Super Administrator" : employee ? "Staf" : "Administrator" } : undefined
      }
    >
      {children}
    </DashboardShell>
  );
}
