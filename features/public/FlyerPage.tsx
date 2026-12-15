import { offerWord } from "@/features/public/compose";
import { flyerDiscountLabel, flyerTone } from "@/features/public/flyerLook";
import { flyerPhoto } from "@/features/public/flyerPhoto";
import { ProductVisual } from "@/features/public/visuals";
import { shopInitials } from "@/features/public/initials";
import { formatDateShortSq, formatEurFromCents } from "@/lib/format";
import type { PublicFolder, PublicOffer } from "@/types";

/**
 * One printed flyer page at A4 proportions (1 : 1.414), used everywhere a flyer
 * is shown. An uploaded flyer image is the page; without one, a front page is
 * typeset from the flyer's own data. Type is sized in `cqw`, so the same page
 * works as a thumbnail and as the detail view.
 */
export function FlyerPage({
  folder,
  items,
  detail = false,
  eager = false,
  sizes = "240px",
  className = "",
}: {
  folder: PublicFolder;
  /** Detail only: up to four products are laid out on the composed page. */
  items?: PublicOffer[];
  /** Load the large rendition. */
  detail?: boolean;
  eager?: boolean;
  sizes?: string;
  className?: string;
}) {
  const uploaded = Boolean(folder.image?.thumb_url);
  const photo = flyerPhoto(folder);
  const url = (detail ? photo.detailUrl : undefined) ?? photo.thumbUrl;
  const discount = flyerDiscountLabel(folder);

  return (
    <span
      data-testid="flyer-page"
      className={`@container relative block aspect-[1000/1414] w-full overflow-hidden rounded-[3px] bg-white text-left shadow-[0_1px_2px_rgba(11,15,14,0.18),0_10px_22px_-10px_rgba(11,15,14,0.35)] ring-1 ring-black/10 ${className}`}
    >
      {uploaded && url ? (
        <>
          {/* Fills the margins of an older landscape upload; a portrait page covers it completely. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt="" aria-hidden className="absolute inset-0 size-full scale-125 object-cover opacity-60 blur-xl" />
          <ProductVisual fill eager={eager} fit="contain" name={folder.title} imageUrl={url} sizes={sizes} />
        </>
      ) : (
        <ComposedPage folder={folder} items={items} eager={eager} sizes={sizes} />
      )}
      {discount ? (
        <span
          role="img"
          aria-label={discount}
          className={`absolute z-10 grid aspect-square w-[27cqw] -rotate-12 place-content-center rounded-full bg-[#e0182d] text-center font-black text-white shadow-md ring-[1cqw] ring-white ${
            uploaded ? "bottom-[4cqw] left-[4cqw]" : "top-[30cqw] right-[3cqw]"
          }`}
        >
          {discount.startsWith("deri ") ? (
            <span aria-hidden className="text-[5cqw] leading-none uppercase">deri</span>
          ) : null}
          <span aria-hidden className="text-[8.5cqw] leading-none tracking-tight tabular-nums">
            {discount.replace("deri ", "")}
          </span>
        </span>
      ) : null}
      {/* Fold shadow along the spine, so the sheet reads as paper. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[5cqw] bg-gradient-to-r from-black/15 via-white/10 to-transparent"
      />
    </span>
  );
}

function ComposedPage({
  folder,
  items,
  eager,
  sizes,
}: {
  folder: PublicFolder;
  items?: PublicOffer[];
  eager: boolean;
  sizes: string;
}) {
  const shop = folder.business?.name ?? "Dyqan";
  const tone = flyerTone(folder.business?.id ?? shop);
  const cover = folder.cover?.thumb_url ?? items?.find((item) => item.image)?.image?.thumb_url;
  const grid = (items ?? []).filter((item) => item.image?.thumb_url).slice(0, 4);
  const count = folder.items_count ?? folder.items?.length ?? 0;

  return (
    <span aria-hidden className="absolute inset-0 flex flex-col bg-[#fdfaf2] text-[#141a17]">
      <span className="flex h-[25cqw] shrink-0 flex-col justify-center px-[6cqw] text-white" style={{ backgroundColor: tone }}>
        <span className="truncate pr-[18cqw] text-[11cqw] leading-none font-black tracking-tight uppercase">{shop}</span>
        <span className="mt-[2cqw] text-[4.2cqw] leading-none font-extrabold tracking-[0.3em] text-[#ffd100] uppercase">
          Fletushka
        </span>
      </span>
      <span className="block shrink-0 px-[6cqw] pt-[4cqw]">
        <span className="line-clamp-2 text-[9cqw] leading-[1.02] font-black tracking-tight break-words uppercase" style={{ color: tone }}>
          {folder.title}
        </span>
      </span>
      {grid.length > 1 ? (
        <span className="grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-[2cqw] p-[4cqw]">
          {grid.map((item) => (
            <span key={item.id} className="relative flex min-h-0 flex-col overflow-hidden rounded-[2cqw] bg-white ring-1 ring-black/5">
              <span className="relative min-h-0 flex-1">
                <ProductVisual fill eager={eager} fit="contain" name={item.name} imageUrl={item.image?.thumb_url} sizes="200px" />
              </span>
              <span className="truncate px-[2cqw] text-[3.6cqw] font-bold">{item.name}</span>
              {item.discounted_price != null ? (
                <span className="m-[1.5cqw] self-start rounded-[1cqw] bg-[#ffd100] px-[2cqw] text-[5.5cqw] font-black tabular-nums">
                  {formatEurFromCents(item.discounted_price)}
                </span>
              ) : null}
            </span>
          ))}
        </span>
      ) : (
        <span className="relative m-[4cqw] min-h-0 flex-1 overflow-hidden rounded-[2cqw] bg-white">
          {cover ? (
            <ProductVisual fill eager={eager} fit="contain" name={folder.cover?.name ?? folder.title} imageUrl={cover} sizes={sizes} />
          ) : (
            <span className="absolute inset-0 grid place-items-center text-[34cqw] font-black opacity-15" style={{ color: tone }}>
              {shopInitials(shop)}
            </span>
          )}
        </span>
      )}
      <span className="flex h-[14cqw] shrink-0 items-center justify-between gap-[3cqw] bg-[#ffd100] px-[6cqw] text-[4.6cqw] font-extrabold tabular-nums">
        <span className="truncate">
          {formatDateShortSq(folder.starts_at).slice(0, 5)} – {formatDateShortSq(folder.expires_at)}
        </span>
        <span className="shrink-0">
          {count} {offerWord(count)}
        </span>
      </span>
    </span>
  );
}
