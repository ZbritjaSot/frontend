import { Bone } from "@/components/ui/Bone";
import { Busy } from "@/components/ui/Busy";

/**
 * Loading states for the business and manager dashboard. Each one follows the layout of
 * the screen or tab it stands in for, and is tall enough to fill the page, so nothing
 * sits half empty while the data loads.
 */

function FieldBone({ label = "w-24" }: { label?: string }) {
  return (
    <div className="grid gap-2">
      <Bone className={`h-3.5 ${label}`} />
      <Bone className="h-11 w-full rounded-lg" />
    </div>
  );
}

/** Offers or flyers table: search, header, rows and pager, like `BizOfferList`. */
export function OfferListSkeleton({ flyer = false, rows = 8 }: { flyer?: boolean; rows?: number }) {
  return (
    <Busy
      label={flyer ? "Duke ngarkuar fletushkat" : "Duke ngarkuar ofertat"}
      className="overflow-hidden rounded-2xl border border-line"
    >
      <div className="border-b border-line px-4 py-3">
        <Bone className="h-10 w-full max-w-sm" />
      </div>
      <div className="hidden items-center gap-6 border-b border-line bg-sunken/60 px-4 py-3 md:flex">
        <Bone className="h-3 w-24 bg-line" />
        <Bone className="ml-auto h-3 w-[3.5rem] bg-line" />
        <Bone className="h-3 w-[3.5rem] bg-line" />
        <Bone className="h-3 w-[3.5rem] bg-line" />
        <Bone className="h-3 w-20 bg-line" />
      </div>
      <ul className="m-0 list-none p-0">
        {Array.from({ length: rows }, (_, index) => (
          <li key={index} className="flex items-center gap-4 border-b border-line px-4 py-4">
            <div className="grid min-w-0 flex-1 gap-2">
              <Bone className={`h-5 ${index % 3 === 0 ? "w-2/5" : index % 3 === 1 ? "w-1/3" : "w-1/2"}`} />
              <Bone className="h-3 w-1/4 md:hidden" />
            </div>
            <Bone className="hidden h-4 w-8 md:block" />
            <Bone className="hidden h-4 w-20 md:block" />
            <Bone className="hidden h-6 w-20 md:block" />
            <div className="flex shrink-0 items-center gap-1.5 md:border-l md:border-line md:pl-4">
              <Bone className="size-9" />
              <Bone className="size-9" />
              <Bone className="hidden size-9 sm:block" />
            </div>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <Bone className="h-4 w-32" />
        <Bone className="h-9 w-48" />
      </div>
    </Busy>
  );
}

/** One flyer or offer: heading, dates, the flyer image and the products table. */
export function OfferViewSkeleton() {
  return (
    <Busy label="Duke ngarkuar" className="grid gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="grid gap-3">
          <Bone className="h-4 w-24" />
          <div className="flex items-center gap-3">
            <Bone className="h-8 w-64 max-w-full" />
            <Bone className="h-6 w-20" />
          </div>
          <Bone className="h-4 w-56" />
        </div>
        <div className="flex gap-2">
          <Bone className="h-11 w-28" />
          <Bone className="h-11 w-24" />
        </div>
      </div>
      <Bone className="aspect-[1000/1414] w-full max-w-xs" />
      <div className="overflow-hidden rounded-2xl border border-line">
        <div className="hidden items-center gap-6 border-b border-line bg-sunken/60 px-4 py-3 md:flex">
          <Bone className="h-3 w-24 bg-line" />
          <Bone className="ml-auto h-3 w-16 bg-line" />
          <Bone className="h-3 w-[3.5rem] bg-line" />
          <Bone className="h-3 w-[3.5rem] bg-line" />
          <Bone className="h-3 w-[3.5rem] bg-line" />
        </div>
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="flex items-center gap-4 border-b border-line px-4 py-3 last:border-b-0">
            <Bone className="size-14 shrink-0 rounded-lg" />
            <div className="grid min-w-0 flex-1 gap-2">
              <Bone className="h-5 w-2/5" />
              <Bone className="h-3 w-1/4" />
            </div>
            <Bone className="hidden h-6 w-16 md:block" />
            <Bone className="hidden h-5 w-16 md:block" />
            <Bone className="hidden h-5 w-[3rem] md:block" />
          </div>
        ))}
      </div>
    </Busy>
  );
}

/** The flyer or offer editor: heading, sticky bar, details, shops and the first products. */
export function OfferFormSkeleton() {
  return (
    <Busy label="Duke ngarkuar" className="flex flex-col gap-10">
      <div className="grid gap-3">
        <Bone className="h-4 w-24" />
        <Bone className="h-8 w-64 max-w-full" />
      </div>
      <div className="grid gap-5 md:grid-cols-2 md:gap-8">
        <FieldBone label="w-28" />
        <FieldBone label="w-20" />
        <FieldBone label="w-24" />
        <FieldBone label="w-24" />
      </div>
      <div className="grid gap-3">
        <Bone className="h-6 w-32" />
        <Bone className="h-4 w-72 max-w-full" />
        <div className="grid gap-2 sm:grid-cols-2">
          {Array.from({ length: 4 }, (_, index) => (
            <Bone key={index} className="h-16 rounded-2xl" />
          ))}
        </div>
      </div>
      <div className="grid gap-3">
        <div className="flex items-baseline justify-between gap-3">
          <Bone className="h-6 w-28" />
          <Bone className="h-4 w-[3rem]" />
        </div>
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="flex items-stretch gap-4 rounded-2xl border border-line p-4">
            <Bone className="size-24 shrink-0 rounded-xl" />
            <div className="grid min-w-0 flex-1 gap-3 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
              <FieldBone label="w-20" />
              <FieldBone label="w-16" />
              <FieldBone label="w-[3.5rem]" />
              <FieldBone label="w-[3.5rem]" />
            </div>
          </div>
        ))}
      </div>
    </Busy>
  );
}

/** Logo, shop name and status above the profile tabs, then the tab bar and a form body. */
export function ProfileSkeleton({ tabs = 6 }: { tabs?: number }) {
  return (
    <Busy label="Duke ngarkuar profilin">
      <div className="flex items-start justify-between gap-4 border-b border-line p-5">
        <div className="flex min-w-0 items-center gap-4">
          <Bone className="size-16 shrink-0 rounded-2xl" />
          <div className="grid gap-2">
            <Bone className="h-3 w-16" />
            <Bone className="h-6 w-48" />
          </div>
        </div>
        <Bone className="h-6 w-16 self-center" />
      </div>
      <div className="mt-4 flex gap-2 overflow-hidden">
        {Array.from({ length: tabs }, (_, index) => (
          <Bone key={index} className="h-9 w-24 shrink-0 rounded-lg" />
        ))}
      </div>
      <div className="mt-6">
        <ProfileFormBody />
      </div>
    </Busy>
  );
}

/** The "Biznesi" tab: address link and the contact and social link fields. */
function ProfileFormBody() {
  return (
    <div className="grid gap-6">
      <div className="grid gap-2 rounded-2xl border border-line p-5">
        <Bone className="h-3 w-16" />
        <Bone className="h-5 w-2/3" />
        <Bone className="h-4 w-1/3" />
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => (
          <FieldBone key={index} label={index % 2 === 0 ? "w-28" : "w-20"} />
        ))}
      </div>
      <Bone className="h-11 w-32" />
    </div>
  );
}

/** "Llogaria" tab: name, email and the password link. */
export function AccountSkeleton() {
  return (
    <Busy label="Duke ngarkuar profilin">
      <div className="grid gap-2 p-5">
        <Bone className="h-3 w-16" />
        <Bone className="h-6 w-48" />
        <Bone className="h-4 w-56" />
      </div>
      <div className="flex items-center justify-between gap-4 border-t border-line px-5 py-4">
        <Bone className="h-5 w-44" />
        <Bone className="size-9" />
      </div>
    </Busy>
  );
}

/** "Orari" tab: the open-all-hours card and the seven weekdays. */
export function HoursSkeleton() {
  return (
    <Busy label="Duke ngarkuar orarin" className="grid gap-3">
      <div className="flex items-center justify-between gap-4 rounded-2xl border border-line p-4">
        <div className="grid flex-1 gap-2">
          <Bone className="h-5 w-40" />
          <Bone className="h-3.5 w-2/3" />
        </div>
        <Bone className="h-7 w-[3rem] rounded-full" />
      </div>
      <div className="overflow-hidden rounded-2xl border border-line">
        {Array.from({ length: 7 }, (_, index) => (
          <div key={index} className="flex items-center gap-4 border-b border-line px-4 py-3 last:border-b-0">
            <Bone className="h-5 w-24" />
            <Bone className="h-10 w-28" />
            <Bone className="h-10 w-28" />
            <Bone className="ml-auto h-6 w-[3rem] rounded-full" />
          </div>
        ))}
      </div>
      <Bone className="h-11 w-36" />
    </Busy>
  );
}

/** "Degët" tab: branch rows under the heading. */
export function BranchRowsSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <Busy label="Duke ngarkuar degët" className="mt-4">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center justify-between gap-3 border-t border-line py-3">
          <div className="grid flex-1 gap-2">
            <Bone className="h-5 w-1/3" />
            <Bone className="h-3.5 w-1/2" />
          </div>
          <Bone className="h-6 w-20" />
        </div>
      ))}
    </Busy>
  );
}

/** "Menaxherët" tab: the list of managers with their locations. */
export function ManagersSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <Busy label="Duke ngarkuar menaxherët" className="py-5">
      <Bone className="h-6 w-32" />
      <Bone className="mt-2 h-4 w-full max-w-xl" />
      <Bone className="mt-1.5 h-4 w-2/3 max-w-md" />
      <ul className="m-0 mt-4 grid list-none gap-0 p-0">
        {Array.from({ length: rows }, (_, index) => (
          <li key={index} className="flex items-center justify-between gap-3 border-t border-line py-3">
            <div className="grid flex-1 gap-2">
              <Bone className="h-5 w-1/4" />
              <Bone className="h-3.5 w-1/3" />
            </div>
            <Bone className="size-9" />
            <Bone className="size-9" />
          </li>
        ))}
      </ul>
      <Bone className="mt-4 h-11 w-36" />
    </Busy>
  );
}

/** "Njoftimet" tab: the switch rows. */
export function NotificationSettingsSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <Busy label="Duke ngarkuar cilësimet" className="mt-4 grid gap-0 rounded-2xl border border-line">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center justify-between gap-4 border-b border-line px-4 py-3.5 last:border-b-0">
          <div className="grid flex-1 gap-2">
            <Bone className="h-5 w-40" />
            <Bone className="h-3.5 w-2/3" />
          </div>
          <Bone className="h-7 w-[3rem] rounded-full" />
        </div>
      ))}
    </Busy>
  );
}

/** The address page: heading, the address fields and the map. */
export function AddressSkeleton({ heading = true }: { heading?: boolean }) {
  return (
    <Busy label="Duke ngarkuar adresën">
      {heading ? (
        <div className="mb-8 grid gap-3">
          <Bone className="h-4 w-20" />
          <Bone className="h-8 w-40" />
        </div>
      ) : null}
      <div className="grid gap-5 md:grid-cols-2">
        {Array.from({ length: 6 }, (_, index) => (
          <FieldBone key={index} label={index % 2 === 0 ? "w-24" : "w-32"} />
        ))}
      </div>
      <Bone className="mt-6 h-72 w-full rounded-2xl" />
      <Bone className="mt-6 h-11 w-36" />
    </Busy>
  );
}

/** Holds a manager's page while their locations load: heading, KPI row and a card. */
export function DashboardPageSkeleton({ label = "Duke ngarkuar lokacionet" }: { label?: string }) {
  return (
    <Busy label={label} className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="grid gap-2">
          <Bone className="h-8 w-32" />
          <Bone className="h-4 w-40" />
        </div>
        <div className="flex gap-2">
          <Bone className="h-11 w-36" />
          <Bone className="h-11 w-36" />
        </div>
      </div>
      <Bone className="h-24 w-full rounded-2xl" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="grid gap-2 px-1 py-1">
            <Bone className="h-6 w-[3rem]" />
            <Bone className="h-4 w-24" />
            <Bone className="h-4 w-28" />
          </div>
        ))}
      </div>
      <Bone className="h-96 w-full rounded-2xl" />
    </Busy>
  );
}

/** The notification bell's list while the inbox loads. */
export function InboxSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <Busy label="Duke ngarkuar njoftimet" className="grid gap-0">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-start gap-3 border-b border-line px-4 py-3 last:border-b-0">
          <Bone className="mt-1 size-2.5 shrink-0 rounded-full" />
          <div className="grid min-w-0 flex-1 gap-2">
            <Bone className="h-4 w-2/3" />
            <Bone className="h-3.5 w-full" />
            <Bone className="h-3 w-20" />
          </div>
        </div>
      ))}
    </Busy>
  );
}
