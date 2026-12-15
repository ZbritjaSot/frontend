import Link from "next/link";
import { FavoriteButton } from "@/components/favorites/FavoriteButton";
import {
  CAMPAIGN_CARD_IMAGE_SIZES,
  CAMPAIGN_GRID_COLUMNS,
  campaignGridClass,
} from "@/features/public/campaignGrid";
import { folderCount, offerWord } from "@/features/public/compose";
import { FlyerPage } from "@/features/public/FlyerPage";
import { flyerPhoto } from "@/features/public/flyerPhoto";
import { Rail } from "@/features/public/Frame";
import { ShopLogo } from "@/features/public/visuals";
import { formatDateShortSq } from "@/lib/format";
import type { PublicFolder } from "@/types";

/** A flyer on the shelf: the portrait page on a tile, its shop and validity underneath. */
export function CampaignPoster({
  folder,
  eager = false,
}: {
  folder: PublicFolder;
  eager?: boolean;
}) {
  const shop = folder.business?.name ?? "Dyqan";
  const count = folderCount(folder);
  const photo = flyerPhoto(folder);

  return (
    <div className="relative h-full min-w-0">
      <Link
        href={`/dosje/${folder.id}`}
        className="group flex h-full flex-col rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
      >
        <span className="block rounded-xl border border-line bg-elevated p-2 sm:p-2.5 dark:border-white/10 dark:bg-[#1a2420]">
          <FlyerPage
            folder={folder}
            eager={eager}
            sizes={CAMPAIGN_CARD_IMAGE_SIZES}
            className="motion-safe:transition motion-safe:duration-300 motion-safe:group-hover:-translate-y-1"
          />
        </span>
        <span className="flex min-w-0 flex-col gap-0.5 px-0.5 pt-2.5">
          <span className="flex min-w-0 items-center gap-2">
            <ShopLogo name={shop} logoUrl={folder.business?.logo_url} size="xs" />
            <span className="min-w-0 truncate text-sm font-extrabold">{shop}</span>
          </span>
          <span className="truncate text-sm">{folder.title}</span>
          <span className="truncate text-xs text-muted tabular-nums">
            {formatDateShortSq(folder.starts_at).slice(0, 5)} – {formatDateShortSq(folder.expires_at)}
          </span>
          <span className="truncate text-xs text-muted">
            {count} {offerWord(count)}
          </span>
        </span>
      </Link>
      <span className="absolute top-3.5 right-3.5 z-20">
        <FavoriteButton
          kind="flyer"
          id={folder.id}
          thumbnailUrl={photo.thumbUrl}
          thumbnailName={photo.name}
        />
      </span>
    </div>
  );
}

export function CampaignRail({
  folders,
  eager = false,
}: {
  folders: PublicFolder[];
  eager?: boolean;
}) {
  if (folders.length === 0) {
    return null;
  }

  return (
    <Rail label="Fletushkat">
      {folders.map((folder) => (
        <div key={folder.id} className="w-[10.5rem] shrink-0 snap-start pt-1 sm:w-[13rem]">
          <CampaignPoster folder={folder} eager={eager} />
        </div>
      ))}
    </Rail>
  );
}

export function CampaignGrid({
  folders,
  eagerCount = 0,
  columns = CAMPAIGN_GRID_COLUMNS,
  phoneLimit = Infinity,
}: {
  folders: PublicFolder[];
  eagerCount?: number;
  columns?: string;
  /** Two-up phones drop flyers past this count, so the last row is never half empty. */
  phoneLimit?: number;
}) {
  if (folders.length === 0) {
    return null;
  }

  return (
    <ul className={campaignGridClass(columns)}>
      {folders.map((folder, index) => (
        <li key={folder.id} className={index >= phoneLimit ? "hidden min-w-0 sm:block" : "min-w-0"}>
          <CampaignPoster folder={folder} eager={index < eagerCount} />
        </li>
      ))}
    </ul>
  );
}
