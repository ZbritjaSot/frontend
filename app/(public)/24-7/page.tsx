import type { Metadata } from "next";
import Link from "next/link";
import { NavIcon } from "@/components/chrome/NavIcon";
import { BackToTop } from "@/features/public/BackToTop";
import { CatalogFilters } from "@/features/public/CatalogFilters";
import { DiscoverForm } from "@/features/public/DiscoverForm";
import { FilterChips } from "@/features/public/FilterChips";
import { Band, EmptyNote, Frame } from "@/features/public/Frame";
import { OpenAllHoursDirectory } from "@/features/public/OpenAllHoursDirectory";
import { fetchOpenAllHoursShops, type OpenAllHoursCity } from "@/features/offers/api";
import { kicker } from "@/features/public/tone";
import { browsePath, showCatalogControls } from "@/lib/browse";
import { publicPageMetadata } from "@/lib/metadata";
import { button } from "@/lib/ui";
import type { PublicBusiness } from "@/types";

const BASE_PATH = "/24-7";
const DESCRIPTION = "Dyqanet dhe marketet që janë hapur 24 orë në ditë, 7 ditë në javë, në Kosovë.";

type OpenAllHoursPageProps = {
  searchParams: Promise<{ q?: string; city?: string; page?: string }>;
};

export async function generateMetadata({
  searchParams,
}: OpenAllHoursPageProps): Promise<Metadata> {
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const city = params.city?.trim() ?? "";
  const filtered = Boolean(q || city || params.page);

  return publicPageMetadata({
    title: city ? `24/7 në ${city}` : q ? `24/7: ${q}` : "Hapur 24/7",
    description: DESCRIPTION,
    path: BASE_PATH,
    ...(filtered ? { index: false } : {}),
  });
}

export default async function OpenAllHoursPage({ searchParams }: OpenAllHoursPageProps) {
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const city = params.city?.trim() || undefined;

  let shops: PublicBusiness[] = [];
  let cities: OpenAllHoursCity[] = [];
  let lastPage = 1;
  let total = 0;
  let failed = false;

  try {
    const result = await fetchOpenAllHoursShops({ q: q || undefined, city });
    shops = result.data;
    cities = result.cities ?? [];
    lastPage = result.meta?.last_page ?? 1;
    total = result.meta?.total ?? shops.length;
  } catch {
    failed = true;
  }

  if (failed) {
    return (
      <Frame className="py-16">
        <EmptyNote
          title="Diçka shkoi keq"
          body="Nuk mundëm t’i ngarkojmë dyqanet 24/7 tani. Provo përsëri së shpejti."
        />
      </Frame>
    );
  }

  const filtered = Boolean(q || city);

  return (
    <Band pad="page">
      <p className={`${kicker} flex items-center gap-1.5`}>
        <NavIcon name="clock" size={14} />
        Gjithmonë hapur
      </p>
      <h1 className="m-0 mt-2 text-title-1">{city ? `24/7 në ${city}` : "Hapur 24/7"}</h1>
      <p className="mt-3 mb-0 max-w-xl text-sm leading-relaxed text-muted">
        {total === 1 ? "1 dyqan" : `${total} dyqane`}
        {city ? ` në ${city}` : ""} që nuk mbyllen kurrë, 24 orë në ditë, çdo ditë të javës.
      </p>
      <div className="mt-6 flex max-w-xl flex-col gap-3">
        <DiscoverForm
          basePath={BASE_PATH}
          q={q}
          city={city}
          categories={[]}
          showCategories={false}
          placeholder="Kërko dyqane 24/7"
        />
        <FilterChips basePath={BASE_PATH} q={q} city={city} />
        {showCatalogControls({ hasResults: shops.length > 0, q, city }) ? (
          <CatalogFilters
            basePath={BASE_PATH}
            q={q}
            city={city}
            cities={cities.map((item) => item.name)}
            cityCounts={Object.fromEntries(cities.map((item) => [item.name, item.count]))}
            showSort={false}
          />
        ) : null}
      </div>
      {shops.length === 0 ? (
        <EmptyNote
          title="Nuk u gjet asgjë"
          body={
            city
              ? `Nuk ka dyqane 24/7 në ${city} ende.`
              : q
                ? "Provo një emër tjetër, ose kthehu te të gjitha dyqanet 24/7."
                : "Ende nuk ka dyqane 24/7. Kthehu së shpejti."
          }
          action={
            filtered ? (
              <Link href={browsePath(BASE_PATH, {})} className={button({ shape: "pill" })}>
                Shiko të gjitha dyqanet 24/7
              </Link>
            ) : null
          }
        />
      ) : (
        <OpenAllHoursDirectory
          key={`${q}|${city ?? ""}`}
          shops={shops}
          lastPage={lastPage}
          q={q}
          city={city}
        />
      )}
      <BackToTop />
    </Band>
  );
}
