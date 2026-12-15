import { apiFetch, ApiError } from "@/lib/api";
import type { HomeSection } from "@/lib/homeSections";
import type {
  CategorySummary,
  Paginated,
  PublicBusiness,
  PublicFolder,
  PublicOffer,
} from "@/types";

const PUBLIC_FETCH: RequestInit = {
  cache: "no-store",
};

export const PUBLIC_BUSINESSES_PAGE_SIZE = 20;

export type PublicOfferQuery = {
  q?: string;
  category?: string;
  business?: string;
  city?: string;
  sort?: "newest" | "oldest" | "cheapest" | "discount";
  perPage?: number;
  page?: number;
};

export type PublicHome = {
  hero: PublicOffer | null;
  heroes: PublicOffer[];
  featured: PublicOffer[];
  fresh: PublicOffer[];
  ending_soon: PublicOffer[];
  flyers: PublicFolder[];
  shops: PublicBusiness[];
  categories: CategorySummary[];
  exclusive: ExclusiveItem[];
  sections: HomeSection[];
  /** Newsletter band picks from starred businesses; a null slot uses the regular sections. */
  inbox?: {
    offer: PublicOffer | null;
    flyer: PublicFolder | null;
    shop: PublicBusiness | null;
  };
};

export type ExclusiveItem =
  | { kind: "offer"; offer: PublicOffer }
  | { kind: "flyer"; flyer: PublicFolder };

export async function fetchPublicSections(): Promise<HomeSection[]> {
  const payload = await apiFetch<{ data: HomeSection[] }>("/sections", {
    ...PUBLIC_FETCH,
  });
  return payload.data;
}

export async function fetchPublicHome(): Promise<PublicHome> {
  const payload = await apiFetch<{ data: PublicHome }>("/home", {
    ...PUBLIC_FETCH,
  });
  return payload.data;
}

export async function fetchPublicBusinesses(
  query: { q?: string; city?: string; page?: number; perPage?: number; rail?: boolean } = {},
): Promise<Paginated<PublicBusiness>> {
  const params = new URLSearchParams();
  params.set("per_page", String(query.perPage ?? PUBLIC_BUSINESSES_PAGE_SIZE));
  if (query.q) {
    params.set("q", query.q);
  }
  if (query.city) {
    params.set("city", query.city);
  }
  if (query.page && query.page > 1) {
    params.set("page", String(query.page));
  }
  if (query.rail) {
    params.set("rail", "1");
  }

  return apiFetch<Paginated<PublicBusiness>>(`/businesses?${params.toString()}`, {
    ...PUBLIC_FETCH,
  });
}

export async function fetchPublicPlacement(
  query: { page?: number; perPage?: number; q?: string; city?: string } = {},
): Promise<Paginated<ExclusiveItem>> {
  const params = new URLSearchParams();
  params.set("per_page", String(query.perPage ?? 12));
  if (query.page && query.page > 1) {
    params.set("page", String(query.page));
  }
  const q = query.q?.trim();
  if (q) {
    params.set("q", q);
  }
  const city = query.city?.trim();
  if (city) {
    params.set("city", city);
  }

  return apiFetch<Paginated<ExclusiveItem>>(`/placement?${params.toString()}`, {
    ...PUBLIC_FETCH,
  });
}

export async function fetchPublicOffers(
  query: PublicOfferQuery = {},
): Promise<Paginated<PublicOffer>> {
  const params = new URLSearchParams();
  params.set("per_page", String(query.perPage ?? 24));
  if (query.q) {
    params.set("q", query.q);
  }
  if (query.category) {
    params.set("category", query.category);
  }
  if (query.business) {
    params.set("business", query.business);
  }
  if (query.city) {
    params.set("city", query.city);
  }
  if (query.sort && query.sort !== "newest") {
    params.set("sort", query.sort);
  }
  if (query.page && query.page > 1) {
    params.set("page", String(query.page));
  }

  return apiFetch<Paginated<PublicOffer>>(`/offers?${params.toString()}`, {
    ...PUBLIC_FETCH,
  });
}

/** Every active city from the admin-managed list, whether or not it has offers yet. */
export async function fetchPublicCities(): Promise<string[]> {
  const payload = await apiFetch<{ data: string[] }>("/cities", { ...PUBLIC_FETCH });
  return payload.data;
}

export async function fetchPublicCategories(): Promise<CategorySummary[]> {
  const payload = await apiFetch<{ data: CategorySummary[] }>("/categories", {
    next: { revalidate: 300 },
  });
  return payload.data;
}

export async function fetchPublicBusiness(id: string): Promise<PublicBusiness> {
  const payload = await apiFetch<{ data: PublicBusiness }>(
    `/businesses/${id}`,
    { ...PUBLIC_FETCH },
  );
  return payload.data;
}

export async function fetchPublicFolders(
  query: PublicOfferQuery & { page?: number } = {},
): Promise<Paginated<PublicFolder>> {
  const params = new URLSearchParams();
  params.set("per_page", String(query.perPage ?? 12));
  if (query.page && query.page > 1) {
    params.set("page", String(query.page));
  }
  if (query.q) {
    params.set("q", query.q);
  }
  if (query.category) {
    params.set("category", query.category);
  }
  if (query.business) {
    params.set("business", query.business);
  }
  if (query.city) {
    params.set("city", query.city);
  }
  if (query.sort && query.sort !== "newest") {
    params.set("sort", query.sort);
  }

  return apiFetch<Paginated<PublicFolder>>(
    `/offer-folders?${params.toString()}`,
    { ...PUBLIC_FETCH },
  );
}

export async function fetchPublicFolder(id: string): Promise<PublicFolder> {
  const payload = await apiFetch<{ data: PublicFolder }>(
    `/offer-folders/${id}`,
    { ...PUBLIC_FETCH },
  );
  return payload.data;
}

export async function recordPublicOfferView(id: string): Promise<void> {
  await apiFetch<void>(`/offers/${id}/view`, {
    method: "POST",
    cache: "no-store",
  });
}

export async function fetchPublicRecommended(id: string): Promise<PublicOffer[]> {
  const payload = await apiFetch<{ data: PublicOffer[] }>(`/offers/${id}/recommended`, {
    ...PUBLIC_FETCH,
  });
  return payload.data;
}

export async function fetchPublicOffer(id: string): Promise<PublicOffer> {
  const payload = await apiFetch<{ data: PublicOffer }>(`/offers/${id}`, {
    ...PUBLIC_FETCH,
  });

  return payload.data;
}

/** Backend cap per batch request (BatchPublicOffersRequest::MAX_IDS). */
export const BATCH_MAX_IDS = 50;

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The batch endpoints 422 on anything that is not a uuid, so callers filter first. */
export function isBatchableId(id: string): boolean {
  return UUID_PATTERN.test(id);
}

async function fetchBatch<T>(path: string, ids: string[]): Promise<T[]> {
  const chunks: string[][] = [];
  for (let index = 0; index < ids.length; index += BATCH_MAX_IDS) {
    chunks.push(ids.slice(index, index + BATCH_MAX_IDS));
  }
  const pages = await Promise.all(
    chunks.map((chunk) =>
      apiFetch<{ data: T[] }>(`${path}?ids=${chunk.map(encodeURIComponent).join(",")}`, {
        ...PUBLIC_FETCH,
      }),
    ),
  );
  return pages.flatMap((page) => page.data);
}

/** Favourites hydration: live offers by id. Missing/expired ids are omitted, not errors. */
export function fetchPublicOffersBatch(ids: string[]): Promise<PublicOffer[]> {
  return fetchBatch<PublicOffer>("/offers/batch", ids);
}

/** Favourites hydration: live flyers by id, in card shape (`items` is empty). */
export function fetchPublicFoldersBatch(ids: string[]): Promise<PublicFolder[]> {
  return fetchBatch<PublicFolder>("/offer-folders/batch", ids);
}

export function isNotFound(error: unknown): boolean {
  return error instanceof ApiError && error.status === 404;
}

export { ApiError };

/** A city in the 24/7 directory, with how many 24/7 locations it has. */
export type OpenAllHoursCity = { name: string; count: number };

export type OpenAllHoursPage = Paginated<PublicBusiness> & { cities?: OpenAllHoursCity[] };

export const OPEN_ALL_HOURS_PAGE_SIZE = 24;

/** 24/7 directory: public locations open around the clock (no rails), plus the cities that have them. */
export async function fetchOpenAllHoursShops(
  query: { q?: string; city?: string; page?: number } = {},
): Promise<OpenAllHoursPage> {
  const params = new URLSearchParams();
  params.set("open_24_7", "1");
  params.set("per_page", String(OPEN_ALL_HOURS_PAGE_SIZE));
  if (query.q) {
    params.set("q", query.q);
  }
  if (query.city) {
    params.set("city", query.city);
  }
  if (query.page && query.page > 1) {
    params.set("page", String(query.page));
  }

  return apiFetch<OpenAllHoursPage>(`/businesses?${params.toString()}`, {
    ...PUBLIC_FETCH,
  });
}

/** Anonymous "wrong price" report. The API dedupes per client and per day. */
export async function reportOfferPrice(offerId: string, message: string): Promise<void> {
  await apiFetch(`/offers/${encodeURIComponent(offerId)}/price-reports`, {
    method: "POST",
    auth: true,
    body: JSON.stringify({ message }),
  });
}
