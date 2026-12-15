import { Bone } from "@/components/ui/Bone";
import { Busy } from "@/components/ui/Busy";

/**
 * Loading states for the admin and super admin panels. Each follows the layout of the
 * page or tab it replaces and is tall enough to fill it.
 */

const titleWidths = ["w-2/5", "w-1/3", "w-1/2", "w-2/5", "w-3/5", "w-1/3"];

/** Search bar, header, rows and pager of an admin table. `columns` is the number of data columns. */
export function AdminTableSkeleton({
  label,
  columns = 3,
  rows = 10,
  search = true,
  pager = true,
}: {
  label: string;
  columns?: number;
  rows?: number;
  search?: boolean;
  pager?: boolean;
}) {
  return (
    <Busy label={label} className="overflow-hidden rounded-2xl border border-line">
      {search ? (
        <div className="border-b border-line px-4 py-3">
          <Bone className="h-10 w-full max-w-sm" />
        </div>
      ) : null}
      <div className="hidden items-center gap-6 border-b border-line bg-sunken px-4 py-3 md:flex">
        <Bone className="h-3 w-24 bg-line" />
        {Array.from({ length: columns - 1 }, (_, index) => (
          <Bone key={index} className={`h-3 w-16 bg-line ${index === 0 ? "ml-auto" : ""}`} />
        ))}
        <Bone className="h-3 w-16 bg-line" />
      </div>
      <ul className="m-0 list-none p-0">
        {Array.from({ length: rows }, (_, index) => (
          <li key={index} className="flex items-center gap-4 border-b border-line px-4 py-3.5 last:border-b-0">
            <div className="grid min-w-0 flex-1 gap-2">
              <Bone className={`h-5 ${titleWidths[index % titleWidths.length]}`} />
              <Bone className="h-3 w-1/4 md:hidden" />
            </div>
            {Array.from({ length: columns - 1 }, (_, col) => (
              <Bone key={col} className={`hidden h-4 md:block ${col === 0 ? "w-28" : "w-20"}`} />
            ))}
            <div className="flex shrink-0 items-center gap-1.5 md:border-l md:border-line md:pl-4">
              <Bone className="size-9" />
              <Bone className="hidden size-9 sm:block" />
            </div>
          </li>
        ))}
      </ul>
      {pager ? (
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <Bone className="h-4 w-32" />
          <Bone className="h-9 w-48" />
        </div>
      ) : null}
    </Busy>
  );
}

/** Plain rows with no table chrome: audit log, price reports, notification history. */
export function AdminRowsSkeleton({ label, rows = 10, bordered = true }: { label: string; rows?: number; bordered?: boolean }) {
  return (
    <Busy label={label} className={bordered ? "overflow-hidden rounded-2xl border border-line" : ""}>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center gap-4 border-b border-line px-4 py-3.5 last:border-b-0">
          <Bone className="hidden h-6 w-20 sm:block" />
          <div className="grid min-w-0 flex-1 gap-2">
            <Bone className={`h-5 ${titleWidths[index % titleWidths.length]}`} />
            <Bone className="h-3.5 w-1/4" />
          </div>
          <Bone className="hidden h-4 w-32 md:block" />
        </div>
      ))}
    </Busy>
  );
}

/** A grid of KPI tiles. */
export function AdminKpiSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div aria-hidden="true" className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="grid gap-2 rounded-2xl border border-line p-4">
          <Bone className="h-8 w-14" />
          <Bone className="h-4 w-28" />
          <Bone className="h-3.5 w-36" />
        </div>
      ))}
    </div>
  );
}

/** KPI tiles followed by the table, for Bizneset and Abonimet. */
export function AdminKpiTableSkeleton({ label, kpis = 6, columns = 3 }: { label: string; kpis?: number; columns?: number }) {
  return (
    <div>
      <AdminKpiSkeleton count={kpis} />
      <AdminTableSkeleton label={label} columns={columns} />
    </div>
  );
}

/** The platform analytics block: stat tiles, chart and the lists beside it. */
export function AdminAnalyticsSkeleton() {
  return (
    <Busy label="Duke ngarkuar analitikën" className="grid gap-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="grid gap-2 rounded-2xl border border-line p-4">
            <Bone className="h-3.5 w-24" />
            <Bone className="h-8 w-20" />
            <Bone className="h-3.5 w-28" />
          </div>
        ))}
      </div>
      <Bone className="h-72 w-full rounded-2xl" />
      <div className="grid gap-4 lg:grid-cols-2">
        <Bone className="h-64 rounded-2xl" />
        <Bone className="h-64 rounded-2xl" />
      </div>
    </Busy>
  );
}

/** The first admin page: attention cards and analytics. */
export function AdminHomeSkeleton() {
  return (
    <Busy label="Duke ngarkuar panelin" className="grid gap-8">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="grid gap-3 rounded-2xl border border-line p-5">
            <Bone className="h-4 w-32" />
            <Bone className="h-9 w-16" />
            <Bone className="h-4 w-44" />
          </div>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="grid gap-2 rounded-2xl border border-line p-4">
            <Bone className="h-3.5 w-24" />
            <Bone className="h-8 w-20" />
            <Bone className="h-3.5 w-28" />
          </div>
        ))}
      </div>
      <Bone className="h-72 w-full rounded-2xl" />
    </Busy>
  );
}

/** The home-page sections editor rows. */
export function AdminSectionsSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <Busy label="Duke ngarkuar seksionet">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center gap-4 border-t border-line px-4 py-3.5">
          <Bone className="size-6 shrink-0" />
          <div className="grid flex-1 gap-2">
            <Bone className="h-5 w-48" />
            <Bone className="h-3.5 w-2/3" />
          </div>
          <Bone className="h-7 w-12 rounded-full" />
        </div>
      ))}
    </Busy>
  );
}

/** Admin home body below the sections editor: a few product rails. */
export function AdminHomeContentSkeleton() {
  return (
    <Busy label="Duke ngarkuar kryefaqen" className="grid gap-8">
      {Array.from({ length: 2 }, (_, rail) => (
        <div key={rail} className="grid gap-3">
          <Bone className="h-6 w-48" />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <Bone key={index} className="aspect-[4/5] rounded-2xl" />
            ))}
          </div>
        </div>
      ))}
    </Busy>
  );
}

/** Platform gallery: a dense grid of square photos. */
export function AdminGallerySkeleton() {
  return (
    <Busy label="Duke ngarkuar galerinë" className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
      {Array.from({ length: 18 }, (_, index) => (
        <Bone key={index} className="aspect-square rounded-xl" />
      ))}
    </Busy>
  );
}

/** One shop's admin profile: header, summary tiles, fields and a card. */
export function AdminProfileSkeleton() {
  return (
    <Busy label="Duke ngarkuar profilin" className="grid gap-6">
      <div className="flex items-center gap-4">
        <Bone className="size-16 shrink-0 rounded-2xl" />
        <div className="grid gap-2">
          <Bone className="h-7 w-56" />
          <Bone className="h-4 w-40" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Bone key={index} className="h-24 rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="grid gap-2">
            <Bone className="h-3.5 w-24" />
            <Bone className="h-11 w-full" />
          </div>
        ))}
      </div>
      <Bone className="h-48 w-full rounded-2xl" />
    </Busy>
  );
}

/** Store picker shown while the new flyer or offers page finds the shops. */
export function AdminStorePickerSkeleton() {
  return (
    <Busy label="Duke ngarkuar dyqanet" className="grid gap-3">
      <Bone className="h-4 w-72 max-w-full" />
      <div className="grid gap-2 sm:grid-cols-2">
        {Array.from({ length: 6 }, (_, index) => (
          <Bone key={index} className="h-16 rounded-2xl" />
        ))}
      </div>
    </Busy>
  );
}

/** Inline list of location checkboxes inside the manager modals. */
export function LocationPickerSkeleton() {
  return (
    <Busy label="Duke ngarkuar lokacionet" className="grid gap-2">
      <Bone className="h-4 w-24" />
      {Array.from({ length: 3 }, (_, index) => (
        <Bone key={index} className="h-12 rounded-xl" />
      ))}
    </Busy>
  );
}

/** Newsletter subscriber rows. */
export function SubscribersSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <Busy label="Duke ngarkuar abonentët">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center justify-between gap-4 border-t border-line px-4 py-3">
          <div className="grid gap-2">
            <Bone className="h-5 w-56 max-w-full" />
            <Bone className="h-3.5 w-24" />
          </div>
          <Bone className="size-9" />
        </div>
      ))}
    </Busy>
  );
}

/** A full-page shell while the admin session is checked: sidebar and a content block. */
export function AdminShellSkeleton({ label = "Duke kontrolluar hyrjen" }: { label?: string }) {
  return (
    <Busy label={label} className="flex min-h-dvh">
      <div className="hidden w-64 shrink-0 border-r border-line p-5 lg:grid lg:content-start lg:gap-3">
        <Bone className="mb-4 h-8 w-32" />
        {Array.from({ length: 9 }, (_, index) => (
          <Bone key={index} className="h-10 w-full" />
        ))}
      </div>
      <div className="grid min-w-0 flex-1 content-start gap-6 p-6">
        <Bone className="h-9 w-48" />
        <AdminKpiSkeleton count={3} />
        <Bone className="h-96 w-full rounded-2xl" />
      </div>
    </Busy>
  );
}

/** A compose form while its options load: a few labelled fields and a button. */
export function AdminFormSkeleton() {
  return (
    <Busy label="Duke ngarkuar" className="grid max-w-2xl gap-5">
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="grid gap-2">
          <Bone className="h-3.5 w-28" />
          <Bone className={index === 3 ? "h-32 w-full" : "h-11 w-full"} />
        </div>
      ))}
      <Bone className="h-11 w-36" />
    </Busy>
  );
}
