"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchPlatformAnalytics, type AnalyticsPeriod } from "@/features/admin/analyticsApi";

export function useAdminAnalytics(days: AnalyticsPeriod) {
  return useQuery({
    queryKey: ["admin", "analytics", days],
    queryFn: () => fetchPlatformAnalytics(days),
    staleTime: 60_000,
    placeholderData: (previous) => previous,
  });
}
