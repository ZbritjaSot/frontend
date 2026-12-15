import { apiFetch } from "@/lib/api";

export type AnalyticsPeriod = 7 | 30 | 90;

export type PlatformAnalytics = {
  period_days: number;
  shops: {
    total: number;
    active: number;
    paying: number;
    expired: number;
    ending_soon: number;
    branches: number;
    new_in_period: number;
    new_in_previous: number;
  };
  content: { live_flyers: number; live_offers: number; avg_discount: number };
  audience: {
    newsletter: number;
    newsletter_new: number;
    app_installs: number;
    app_active: number;
    push_enabled: number;
  };
  views: {
    total: number;
    previous: number;
    series: { date: string; views: number }[];
  };
  revenue: {
    /** Integer cents. */
    period: number;
    previous: number;
    months: { month: string; total: number }[];
  };
  top_shops: { id: string; name: string; city: string | null; views: number; offers: number }[];
  cities: { city: string; shops: number }[];
};

export async function fetchPlatformAnalytics(days: AnalyticsPeriod): Promise<PlatformAnalytics> {
  const body = await apiFetch<{ data: PlatformAnalytics }>(`/admin/analytics?days=${days}`, { auth: true });
  return body.data;
}
