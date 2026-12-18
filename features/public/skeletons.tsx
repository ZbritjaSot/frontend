import { CAMPAIGN_GRID_COLUMNS, CAMPAIGN_HOME_GRID_COLUMNS } from "@/features/public/campaignGrid";

/** Same shell as `Frame`: max-w-7xl with the page gutters. */
const frame = "mx-auto w-full max-w-7xl px-5 sm:px-8";

function Bone({
  className,
}: {
  className: string;
}) {
  // Defaults only when the caller did not set them, so rounded-2xl / rounded-hero
  // and the forest-hero tints are the classes that actually paint.
  const radius = /\brounded-/.test(className) ? "" : "rounded-lg";
  const tone = /\bbg-/.test(className) ? "" : "bg-sunken";
  return (
    <div
      className={["motion-safe:animate-pulse", radius, tone, className].filter(Boolean).join(" ")}
    />
  );
}

/**
 * Category chips are a horizontally scrolling row, so the skeleton paints enough of
 * them to fill the widest frame (1280px / 76px) and lets overflow-hidden clip the rest.
 */
const CHIP_COUNT = 18;

function ChipRowSkeleton({ className = "mt-4" }: { className?: string }) {
  return (
    <div className={`${className} flex gap-3 overflow-hidden`}>
      {Array.from({ length: CHIP_COUNT }, (_, index) => (
        <div key={index} className="flex w-[4.75rem] shrink-0 flex-col items-center gap-2">
          <Bone className="size-12 rounded-full" />
          {/* Not `w-12`: the phone tap floor in globals.css would stretch this bar to 44px. */}
          <Bone className="h-2.5 w-[3rem] rounded-full" />
        </div>
      ))}
    </div>
  );
}

type Breakpoints = { base: number; sm: number; lg: number; xl: number };

const REVEAL = {
  block: { sm: "hidden sm:block", lg: "hidden lg:block", xl: "hidden xl:block" },
  grid: { sm: "hidden sm:grid", lg: "hidden lg:grid", xl: "hidden xl:grid" },
} as const;

/**
 * Shows only whole rows at each breakpoint: `show` is how many cards fit in full rows
 * on phones, sm, lg and xl, so a wide screen never ends on a half-empty row.
 */
function fillClass(index: number, show: Breakpoints, display: "block" | "grid"): string {
  if (index < show.base) {
    return "";
  }
  if (index < show.sm) {
    return REVEAL[display].sm;
  }
  if (index < show.lg) {
    return REVEAL[display].lg;
  }
  return REVEAL[display].xl;
}

const FLYER_ROWS: Breakpoints = { base: 6, sm: 9, lg: 12, xl: 15 };
const HOME_FLYER_ROWS: Breakpoints = { base: 6, sm: 9, lg: 15, xl: 15 };
const PRODUCT_ROWS: Breakpoints = { base: 6, sm: 9, lg: 12, xl: 12 };

function FlyerCardBone({ className = "" }: { className?: string }) {
  return (
    <div className={`grid gap-2 ${className}`}>
      <Bone className="aspect-[1000/1414] w-full rounded-xl" />
      <Bone className="h-4 w-2/3" />
      <Bone className="h-3 w-1/2 rounded-full" />
    </div>
  );
}

function ProductCardBone({ className = "" }: { className?: string }) {
  return (
    <div className={`grid gap-2 ${className}`}>
      <Bone className="aspect-square max-md:aspect-[5/4] rounded-2xl" />
      <Bone className="h-3 w-1/2 rounded-full" />
      <Bone className="h-4 w-5/6" />
      <Bone className="h-4 w-2/5" />
    </div>
  );
}

function PartnerRowBone() {
  return (
    <div className="grid gap-3 border-b border-line pb-4">
      <div className="flex items-center gap-3">
        <Bone className="size-12 rounded-2xl" />
        <div className="grid flex-1 gap-2">
          <Bone className="h-5 w-1/2" />
          <Bone className="h-3 w-1/3" />
        </div>
      </div>
      <div className="flex gap-2.5 overflow-hidden">
        {Array.from({ length: 8 }, (_, index) => (
          <Bone key={index} className="h-36 w-[9.5rem] shrink-0 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

function ShopCardBone() {
  return (
    <div className="grid gap-4 rounded-2xl border border-line p-5">
      <div className="flex items-start gap-3">
        <Bone className="size-16 rounded-2xl" />
        <div className="grid flex-1 gap-2">
          <Bone className="h-5 w-2/3" />
          <Bone className="h-3 w-1/2 rounded-full" />
        </div>
      </div>
      <Bone className="h-9 w-full rounded-xl" />
      <div className="flex gap-2">
        <Bone className="h-11 w-28 rounded-full" />
        <Bone className="ml-auto h-11 w-24 rounded-full" />
      </div>
    </div>
  );
}

/** Next page of flyers while scrolling: one more row in the real grid. */
export function FlyerLoadMoreSkeleton() {
  return (
    <div aria-busy="true" aria-label="Duke ngarkuar fletushkat" className={`mt-7 grid gap-x-3 gap-y-7 sm:gap-x-4 ${CAMPAIGN_GRID_COLUMNS}`}>
      {Array.from({ length: 5 }, (_, index) => (
        <FlyerCardBone key={index} className={fillClass(index, { base: 2, sm: 3, lg: 4, xl: 5 }, "grid")} />
      ))}
    </div>
  );
}

/** Next page of products while scrolling: one more row in the real grid. */
export function ProductLoadMoreSkeleton() {
  return (
    <div aria-busy="true" aria-label="Duke ngarkuar ofertat" className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {Array.from({ length: 4 }, (_, index) => (
        <ProductCardBone key={index} className={fillClass(index, { base: 2, sm: 3, lg: 4, xl: 4 }, "grid")} />
      ))}
    </div>
  );
}

/** Next page of partners while scrolling. */
export function PartnerLoadMoreSkeleton() {
  return (
    <div aria-busy="true" aria-label="Duke ngarkuar partnerët" className="mt-6 grid gap-6">
      <PartnerRowBone />
      <PartnerRowBone />
    </div>
  );
}

/** Next page of 24/7 shops while scrolling: one more row of cards. */
export function ShopCardsLoadMoreSkeleton() {
  return (
    <div aria-busy="true" aria-label="Duke ngarkuar dyqanet 24/7" className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }, (_, index) => (
        <div key={index} className={index === 2 ? "hidden lg:block" : ""}>
          <ShopCardBone />
        </div>
      ))}
    </div>
  );
}

export function HomePageSkeleton() {
  return (
    <div aria-busy="true" aria-label="Duke ngarkuar kryefaqen" className="pb-16">
      <div className={`${frame} pt-3`}>
        <Bone className="h-14 w-full rounded-full" />
        <ChipRowSkeleton />
      </div>
      <div className="mt-6 bg-forest text-ivory">
        <div className={`${frame} py-8 sm:py-10`}>
          <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12">
            <div className="grid min-w-0 gap-4">
              <Bone className="h-10 w-3/5 bg-white/15" />
              <div className="flex items-center gap-3">
                <Bone className="size-12 rounded-2xl bg-white/15" />
                <Bone className="h-5 w-40 bg-white/15" />
              </div>
              <Bone className="h-8 w-4/5 bg-white/15" />
              <Bone className="h-5 w-28 bg-white/15" />
            </div>
            <Bone className="aspect-[4/3] w-full rounded-hero bg-white/10" />
            <div className="flex h-11 items-center gap-2 lg:col-span-2">
              <Bone className="h-2.5 w-8 rounded-full bg-accent/80" />
              <Bone className="size-2.5 rounded-full bg-white/30" />
            </div>
          </div>
        </div>
      </div>
      <div className={`${frame} mt-10`}>
        <Bone className="h-8 w-48" />
        <div className="mt-4 flex gap-3 overflow-hidden">
          {Array.from({ length: 8 }, (_, index) => (
            <Bone key={index} className="aspect-[4/5] w-56 shrink-0 rounded-2xl" />
          ))}
        </div>
      </div>
      <div className={`${frame} mt-10`}>
        <Bone className="h-8 w-40" />
        <div className={`mt-4 grid gap-3 sm:gap-4 ${CAMPAIGN_HOME_GRID_COLUMNS}`}>
          {Array.from({ length: 15 }, (_, index) => (
            <Bone
              key={index}
              className={`aspect-[1000/1414] w-full rounded-xl ${fillClass(index, HOME_FLYER_ROWS, "block")}`}
            />
          ))}
        </div>
      </div>
      <div className={`${frame} mt-10 flex gap-3 overflow-hidden`}>
        {Array.from({ length: 6 }, (_, index) => (
          <Bone key={index} className="h-[4.5rem] w-[17.5rem] shrink-0 rounded-lg" />
        ))}
      </div>
    </div>
  );
}

export function OfferCatalogueSkeleton() {
  return (
    <div aria-busy="true" aria-label="Duke ngarkuar ofertat" className={`${frame} py-8`}>
      <Bone className="h-3 w-24 rounded-full" />
      <Bone className="mt-3 h-14 w-2/3" />
      <Bone className="mt-4 h-5 w-52" />
      <Bone className="mt-5 h-11 w-full max-w-xl rounded-full" />
      <ChipRowSkeleton />
      <div className="mt-4 flex gap-2">
        <Bone className="h-11 w-32 rounded-full" />
        <Bone className="h-11 w-36 rounded-full" />
      </div>
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 12 }, (_, index) => (
          <ProductCardBone key={index} className={fillClass(index, PRODUCT_ROWS, "grid")} />
        ))}
      </div>
    </div>
  );
}

export function FlyerCatalogueSkeleton() {
  return (
    <div aria-busy="true" aria-label="Duke ngarkuar fletushkat" className={`${frame} py-8`}>
      <Bone className="h-3 w-24 rounded-full" />
      <Bone className="mt-3 h-14 w-2/3" />
      <Bone className="mt-4 h-5 w-56" />
      <Bone className="mt-5 h-11 w-full max-w-xl rounded-full" />
      <ChipRowSkeleton />
      <div className="mt-4 flex gap-2">
        <Bone className="h-11 w-32 rounded-full" />
        <Bone className="h-11 w-36 rounded-full" />
      </div>
      <div className={`mt-8 grid gap-x-3 gap-y-7 sm:gap-x-4 ${CAMPAIGN_GRID_COLUMNS}`}>
        {Array.from({ length: 15 }, (_, index) => (
          <FlyerCardBone key={index} className={fillClass(index, FLYER_ROWS, "grid")} />
        ))}
      </div>
    </div>
  );
}

export function PartnerDirectorySkeleton() {
  return (
    <div aria-busy="true" aria-label="Duke ngarkuar partnerët" className={`${frame} py-8`}>
      <Bone className="h-3 w-24 rounded-full" />
      <Bone className="mt-3 h-14 w-1/2" />
      <Bone className="mt-5 h-11 w-full max-w-xl rounded-full" />
      <Bone className="mt-4 h-11 w-32 rounded-full" />
      <div className="mt-8 grid gap-6">
        {Array.from({ length: 6 }, (_, index) => (
          <PartnerRowBone key={index} />
        ))}
      </div>
    </div>
  );
}

export function OpenAllHoursSkeleton() {
  return (
    <div aria-busy="true" aria-label="Duke ngarkuar dyqanet 24/7" className={`${frame} py-8`}>
      <Bone className="h-3 w-28 rounded-full" />
      <Bone className="mt-3 h-14 w-1/2" />
      <Bone className="mt-4 h-5 w-72 max-w-full" />
      <Bone className="mt-6 h-11 w-full max-w-xl rounded-full" />
      <div className="mt-4 flex gap-2 overflow-hidden">
        {Array.from({ length: 5 }, (_, index) => (
          <Bone key={index} className="h-11 w-28 shrink-0 rounded-full" />
        ))}
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <ShopCardBone key={index} />
        ))}
      </div>
    </div>
  );
}

export function OfferDetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Duke ngarkuar ofertën" className={`${frame} py-8`}>
      <Bone className="h-4 w-64 max-w-full" />
      <div className="mt-6 grid items-start gap-8 lg:grid-cols-12 lg:items-stretch lg:gap-10">
        <Bone className="aspect-[4/3] w-full rounded-2xl lg:col-span-7" />
        <div className="grid gap-3 lg:col-span-5">
          <Bone className="h-3 w-24 rounded-full" />
          <Bone className="h-10 w-4/5" />
          <Bone className="h-7 w-32" />
          <Bone className="h-4 w-40" />
          <div className="mt-2 flex items-center gap-3">
            <Bone className="size-11 rounded-lg" />
            <Bone className="h-5 w-40" />
          </div>
        </div>
      </div>
      <Bone className="mt-10 h-6 w-48" />
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Bone key={index} className="aspect-square max-md:aspect-[5/4] rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

export function FlyerDetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Duke ngarkuar fletushkën">
      <div className="bg-forest text-ivory">
        <div className={`${frame} py-8 sm:py-12`}>
          <Bone className="h-4 w-56 max-w-full bg-white/15" />
          <div className="mt-8 grid items-center gap-8 lg:grid-cols-[26rem_minmax(0,1fr)] lg:gap-14">
            <Bone className="mx-auto aspect-[1000/1414] w-full max-w-[22rem] rounded-[3px] bg-white/10 lg:max-w-[26rem]" />
            <div className="grid min-w-0 gap-3">
              <Bone className="h-12 w-4/5 bg-white/15" />
              <Bone className="h-4 w-2/3 bg-white/15" />
              <div className="flex items-center gap-3">
                <Bone className="size-7 rounded-lg bg-white/15" />
                <Bone className="h-4 w-32 bg-white/15" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className={`${frame} py-8`}>
        <Bone className="h-8 w-36" />
        <div className="mt-4 grid gap-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="flex items-center gap-4">
              <Bone className="size-20 rounded-2xl" />
              <div className="grid flex-1 gap-2">
                <Bone className="h-4 w-2/3" />
                <Bone className="h-4 w-1/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ShopDetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Duke ngarkuar dyqanin" className={`${frame} py-8`}>
      <div className="rounded-2xl border border-line p-5">
        <Bone className="size-[4.5rem] rounded-2xl" />
        <Bone className="mt-3 h-3 w-24 rounded-full" />
        <Bone className="mt-2 h-10 w-1/2" />
        <Bone className="mt-2 h-4 w-40" />
      </div>
      <Bone className="mt-5 h-11 w-full max-w-xl rounded-full" />
      <ChipRowSkeleton />
      <Bone className="mt-8 h-8 w-40" />
      <Bone className="mt-4 h-36 w-full rounded-2xl" />
      <Bone className="mt-8 h-7 w-48" />
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Bone key={index} className="aspect-square max-md:aspect-[5/4] rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

export function FavoritesSkeleton() {
  return (
    <div aria-busy="true" aria-label="Duke ngarkuar të preferuarat" className="mt-10 grid gap-8">
      <div>
        <Bone className="h-3 w-28 rounded-full" />
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Bone className="h-40 rounded-2xl" />
          <Bone className="h-40 rounded-2xl" />
        </div>
      </div>
      <div>
        <Bone className="h-3 w-24 rounded-full" />
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="grid gap-2">
              <Bone className="aspect-square max-md:aspect-[5/4] rounded-2xl" />
              <Bone className="h-4 w-3/4" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
