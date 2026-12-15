"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useCallback, useMemo } from "react";
import { NavIcon } from "@/components/chrome/NavIcon";
import { whatsappHref } from "@/features/business/links";
import { fetchOpenAllHoursShops, OPEN_ALL_HOURS_PAGE_SIZE } from "@/features/offers/api";
import { OpenAllHoursBadge } from "@/features/public/OpenAllHoursBadge";
import { panel } from "@/features/public/tone";
import { ShopCardsLoadMoreSkeleton } from "@/features/public/skeletons";
import { ShopLogo } from "@/features/public/visuals";
import { mapsUrl } from "@/lib/maps";
import { normalizePage, uniqueById } from "@/lib/pages";
import { useInfiniteSentinel } from "@/lib/useInfiniteSentinel";
import type { PublicBusiness } from "@/types";

/** Infinite grid of 24/7 shop cards. */
export function OpenAllHoursDirectory({
  shops,
  lastPage,
  q,
  city,
}: {
  shops: PublicBusiness[];
  lastPage: number;
  q?: string;
  city?: string;
}) {
  const query = useInfiniteQuery({
    queryKey: ["open-all-hours-directory", q ?? "", city ?? ""],
    queryFn: async ({ pageParam }) =>
      normalizePage(
        await fetchOpenAllHoursShops({ q: q || undefined, city, page: pageParam }),
        pageParam,
        OPEN_ALL_HOURS_PAGE_SIZE,
      ),
    initialPageParam: 1,
    getNextPageParam: (last, _pages, page) =>
      page < (last.meta?.last_page ?? page) ? page + 1 : undefined,
    initialData: () => ({
      pages: [
        {
          data: shops,
          meta: { current_page: 1, last_page: lastPage, per_page: OPEN_ALL_HOURS_PAGE_SIZE, total: shops.length },
        },
      ],
      pageParams: [1],
    }),
  });

  const items = useMemo(() => uniqueById(query.data?.pages), [query.data]);
  const failed = query.isFetchNextPageError;
  // See `PartnerBoard`: gate on `isFetching` so a background refetch is never cancelled.
  const queryFetchNextPage = query.fetchNextPage;
  const onLoadMore = useCallback(() => queryFetchNextPage(), [queryFetchNextPage]);
  const sentinel = useInfiniteSentinel({
    onLoadMore,
    enabled: Boolean(query.hasNextPage) && !query.isFetching && !failed,
  });

  return (
    <div className="mt-8">
      <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((shop) => (
          <li key={shop.id} className="min-w-0">
            <OpenAllHoursCard shop={shop} />
          </li>
        ))}
      </ul>
      <div ref={sentinel} className="h-8" />
      {query.isFetchingNextPage ? <ShopCardsLoadMoreSkeleton /> : null}
      {failed ? (
        <p className="m-0 text-center">
          <button
            type="button"
            className="cursor-pointer border-0 bg-transparent text-sm font-semibold text-ink underline"
            onClick={() => {
              void query.fetchNextPage();
            }}
          >
            Provo përsëri
          </button>
        </p>
      ) : null}
    </div>
  );
}

const iconAction =
  "inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-line text-ink hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus dark:border-white/10";

export function OpenAllHoursCard({ shop }: { shop: PublicBusiness }) {
  const street = shop.street ?? shop.neighborhood ?? shop.village;
  const place = shop.city ?? shop.municipality;
  const hasMap = Boolean(shop.address?.trim()) || (shop.latitude != null && shop.longitude != null);
  const whatsapp = shop.whatsapp ? whatsappHref(shop.whatsapp) : null;
  const shopHref = `/biznese/${shop.id}`;

  return (
    <article className={`${panel} flex h-full flex-col gap-4 p-4 sm:p-5`}>
      <div className="flex min-w-0 items-start gap-3">
        <Link
          href={shopHref}
          tabIndex={-1}
          aria-hidden
          className="shrink-0 rounded-2xl"
        >
          <ShopLogo name={shop.name} logoUrl={shop.logo_url} size="lg" />
        </Link>
        <div className="grid min-w-0 flex-1 gap-1">
          <div className="flex min-w-0 items-start justify-between gap-2">
            <h2 className="m-0 min-w-0 text-lg leading-tight font-extrabold tracking-tight">
              <Link
                href={shopHref}
                className="line-clamp-2 break-words hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
              >
                {shop.name}
              </Link>
            </h2>
            <OpenAllHoursBadge />
          </div>
          {street || place ? (
            <p className="m-0 flex min-w-0 items-start gap-1.5 text-sm text-muted">
              <NavIcon name="pin" size={16} className="mt-0.5 shrink-0" />
              <span className="min-w-0">
                {street ? <span className="block truncate">{street}</span> : null}
                {place ? <span className="block truncate font-semibold text-ink">{place}</span> : null}
              </span>
            </p>
          ) : null}
        </div>
      </div>

      <p className="m-0 flex items-center gap-2 rounded-xl bg-sunken px-3 py-2 text-sm font-semibold">
        <NavIcon name="clock" size={16} className="shrink-0 text-accent-fg" />
        <span>
          Hapur tani <span className="font-normal text-muted">· 24 orë, 7 ditë</span>
        </span>
      </p>

      <div className="mt-auto flex items-center gap-2">
        <Link
          href={shopHref}
          className="inline-flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full bg-accent px-4 text-sm font-bold text-charcoal hover:bg-accent/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          Shiko dyqanin
          <NavIcon name="arrow-forward" size={16} />
        </Link>
        {hasMap ? (
          <a
            href={mapsUrl(shop)}
            target="_blank"
            rel="noopener noreferrer"
            className={iconAction}
            title="Udhëzime"
            aria-label={`Udhëzime për te ${shop.name} (hapet në hartë)`}
          >
            <NavIcon name="pin" size={18} />
          </a>
        ) : null}
        {whatsapp ? (
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className={iconAction}
            title="WhatsApp"
            aria-label={`Shkruaj ${shop.name} në WhatsApp`}
          >
            <NavIcon name="send" size={18} />
          </a>
        ) : null}
      </div>
    </article>
  );
}
