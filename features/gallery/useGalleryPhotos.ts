"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { fetchAdminGallery, fetchAdminPlatformGallery } from "@/features/gallery/api";
import type { OfferImage, Paginated } from "@/types";

export type GallerySource = "mine" | "platform";

export const GALLERY_PAGE_SIZE = 24;

export function mineGalleryKey(businessId?: string, q = "") {
  return ["admin", "gallery", businessId, q] as const;
}

export function platformGalleryKey(q = "") {
  return ["admin", "platform-gallery", q] as const;
}

function nextPage(last: Paginated<OfferImage>): number | undefined {
  const meta = last.meta;
  if (!meta || meta.current_page >= meta.last_page) {
    return undefined;
  }
  return meta.current_page + 1;
}

/** Admin only: paged photos from the ZbritjaSot gallery, or from a shop's own photos. Businesses upload directly and have no gallery. */
export function useGalleryPhotos({
  source,
  businessId,
  q,
  enabled,
}: {
  source: GallerySource;
  businessId?: string;
  q: string;
  enabled: boolean;
}) {
  return useInfiniteQuery({
    queryKey:
      source === "mine" ? mineGalleryKey(businessId, q) : platformGalleryKey(q),
    queryFn: ({ pageParam }): Promise<Paginated<OfferImage>> => {
      const params = { q, page: pageParam, per_page: GALLERY_PAGE_SIZE };
      if (source === "platform") {
        return fetchAdminPlatformGallery(params);
      }
      return fetchAdminGallery(businessId!, params);
    },
    initialPageParam: 1,
    getNextPageParam: nextPage,
    // "mine" needs the shop the admin is editing.
    enabled: enabled && (source === "platform" || !!businessId),
  });
}
