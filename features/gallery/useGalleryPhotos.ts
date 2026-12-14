"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import {
  fetchAdminGallery,
  fetchAdminPlatformGallery,
  fetchBizPlatformGallery,
} from "@/features/gallery/api";
import type { OfferImage, Paginated } from "@/types";

export type GalleryAudience = "biz" | "admin" | "manager";
export type GallerySource = "mine" | "platform";

export const GALLERY_PAGE_SIZE = 24;

export function mineGalleryKey(businessId?: string, q = "") {
  return ["admin", "gallery", businessId, q] as const;
}

export function platformGalleryKey(gallery: GalleryAudience, q = "") {
  return gallery === "admin"
    ? (["admin", "platform-gallery", q] as const)
    : (["biz", "platform-gallery", q] as const);
}

function nextPage(last: Paginated<OfferImage>): number | undefined {
  const meta = last.meta;
  if (!meta || meta.current_page >= meta.last_page) {
    return undefined;
  }
  return meta.current_page + 1;
}

/** Paged photos from the ZbritjaSot gallery, or (admin only) from a shop's own photos. */
export function useGalleryPhotos({
  source,
  gallery,
  businessId,
  q,
  enabled,
}: {
  source: GallerySource;
  gallery: GalleryAudience;
  businessId?: string;
  q: string;
  enabled: boolean;
}) {
  return useInfiniteQuery({
    queryKey:
      source === "mine" ? mineGalleryKey(businessId, q) : platformGalleryKey(gallery, q),
    queryFn: ({ pageParam }): Promise<Paginated<OfferImage>> => {
      const params = { q, page: pageParam, per_page: GALLERY_PAGE_SIZE };
      if (source === "platform") {
        return gallery === "admin"
          ? fetchAdminPlatformGallery(params)
          : fetchBizPlatformGallery(params);
      }
      return fetchAdminGallery(businessId!, params);
    },
    initialPageParam: 1,
    getNextPageParam: nextPage,
    // "mine" exists only on the admin picker, which always knows the shop.
    enabled: enabled && (source === "platform" || (gallery === "admin" && !!businessId)),
  });
}
