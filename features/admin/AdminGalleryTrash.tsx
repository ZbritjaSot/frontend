"use client";

import Image from "next/image";
import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import {
  fetchAdminTrashedPlatformGallery,
  restoreAdminPlatformGallery,
} from "@/features/gallery/api";
import { validationMessage } from "@/lib/api";
import { button, fieldError } from "@/lib/ui";

export const adminGalleryTrashQueryKey = ["admin", "platform-gallery-trash"] as const;

/** Super admin only (the API refuses everyone else): photos an admin removed, with a Restore button. */
export function AdminGalleryTrash({ open, onClose }: { open: boolean; onClose: () => void }) {
  const queryClient = useQueryClient();
  const [restoringId, setRestoringId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const trashed = useInfiniteQuery({
    queryKey: adminGalleryTrashQueryKey,
    queryFn: ({ pageParam }) => fetchAdminTrashedPlatformGallery({ page: pageParam, per_page: 24 }),
    initialPageParam: 1,
    getNextPageParam: (last) =>
      last.meta && last.meta.current_page < last.meta.last_page ? last.meta.current_page + 1 : undefined,
    enabled: open,
  });
  const images = trashed.data?.pages.flatMap((page) => page.data) ?? [];

  async function restore(id: string) {
    setError(null);
    setRestoringId(id);
    try {
      await restoreAdminPlatformGallery(id);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: adminGalleryTrashQueryKey }),
        queryClient.invalidateQueries({ queryKey: ["admin", "platform-gallery"] }),
      ]);
    } catch (caught) {
      setError(validationMessage(caught, "Fotoja nuk u rikthye."));
    } finally {
      setRestoringId(null);
    }
  }

  return (
    <Modal open={open} title="Fotot e fshira" size="lg" onClose={onClose}>
      {error ? (
        <p className={`${fieldError} mb-3`} role="alert">
          {error}
        </p>
      ) : null}
      {trashed.isError ? (
        <p className={fieldError} role="alert">
          {validationMessage(trashed.error, "Nuk mundëm ta ngarkojmë listën.")}
        </p>
      ) : trashed.isLoading ? (
        <p className="m-0 text-sm text-muted">Duke ngarkuar…</p>
      ) : images.length === 0 ? (
        <p className="m-0 text-sm text-muted">Nuk ka foto të fshira.</p>
      ) : (
        <ul className="m-0 grid max-h-[min(28rem,60vh)] list-none grid-cols-2 gap-3 overflow-y-auto p-0 sm:grid-cols-3 md:grid-cols-4">
          {images.map((image) => (
            <li key={image.id} className="overflow-hidden rounded-2xl border border-line bg-sunken">
              <span className="relative block aspect-square">
                <Image
                  src={image.thumb_url}
                  alt={image.title ?? ""}
                  fill
                  unoptimized
                  className="object-cover"
                  sizes="160px"
                />
              </span>
              <div className="grid gap-2 border-t border-line p-2">
                <p className="m-0 truncate text-sm font-semibold text-ink">{image.title || "Pa titull"}</p>
                <button
                  type="button"
                  className={button({ variant: "secondary", size: "sm" })}
                  disabled={restoringId !== null}
                  onClick={() => void restore(image.id)}
                >
                  {restoringId === image.id ? "Duke rikthyer…" : "Rikthe"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {trashed.hasNextPage ? (
        <button
          type="button"
          className={`${button({ variant: "secondary", size: "sm" })} mt-3`}
          disabled={trashed.isFetchingNextPage}
          onClick={() => void trashed.fetchNextPage()}
        >
          {trashed.isFetchingNextPage ? "Duke ngarkuar…" : "Ngarko më shumë"}
        </button>
      ) : null}
    </Modal>
  );
}
