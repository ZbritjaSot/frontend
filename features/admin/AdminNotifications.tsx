"use client";

import { AdminRowsSkeleton, AdminFormSkeleton } from "@/features/admin/adminSkeletons";
import { CloseIcon } from "@/components/ui/icons";
import { useEffect, useId, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { DateTimeField } from "@/components/ui/DateTimeField";
import { Modal } from "@/components/ui/Modal";
import { Pagination } from "@/components/ui/Pagination";
import { TabPanel, Tabs } from "@/components/ui/Tabs";
import { Tooltip } from "@/components/ui/Tooltip";
import type { NewsletterPick } from "@/features/admin/newsletterApi";
import {
  NOTIFICATIONS_PAGE_SIZE,
  type AdminNotification,
  type AdminNotificationStatus,
  type ComposableNotificationType,
  type NotificationAudience,
  type NotificationPlatform,
} from "@/features/admin/notificationsApi";
import { useNewsletterPicks } from "@/hooks/useAdminNewsletter";
import {
  useCancelNotification,
  useComposeNotification,
  useNotificationEstimate,
  useNotificationHistory,
  useNotificationOptions,
} from "@/hooks/useAdminNotifications";
import { validationMessage } from "@/lib/api";
import { toDateTimeLocalValue } from "@/lib/datetime";
import { formatDateTimeShortSq } from "@/lib/format";
import { button, checkInput, fieldError, fieldLabel, iconButton, input, pageTitle, panelLead, statusBadge } from "@/lib/ui";
import {
  NOTIFICATION_BODY_MAX,
  NOTIFICATION_CONFIRM_WORD,
  NOTIFICATION_MAX_TARGETS,
  NOTIFICATION_TITLE_MAX,
  completeAudience,
  confirmsSendToAll,
  linkPath,
  notificationComposeSchema,
  scheduleError,
  type NotificationLink,
} from "@/schemas/notification";

type AudienceMode = NotificationAudience["type"];
type LinkKind = NotificationLink["kind"];
type PickKind = "offer" | "bundle" | "business";

const chipOn =
  "inline-flex min-h-10 cursor-pointer items-center rounded-full border border-accent bg-accent px-4 text-sm font-bold text-charcoal";
const chipOff =
  "inline-flex min-h-10 cursor-pointer items-center rounded-full border border-line bg-transparent px-4 text-sm font-bold text-muted hover:text-ink";
const sectionTitle = "m-0 text-sm font-semibold text-ink";

const audienceModes: { id: AudienceMode; label: string }[] = [
  { id: "all_devices", label: "Të gjithë" },
  { id: "devices_in_cities", label: "Sipas qytetit" },
  { id: "shop_followers", label: "Ndjekësit e dyqaneve" },
];

const platformChoices: { id: NotificationPlatform | null; label: string }[] = [
  { id: null, label: "iPhone dhe Android" },
  { id: "ios", label: "Vetëm iPhone" },
  { id: "android", label: "Vetëm Android" },
];

const linkChoices: { id: LinkKind; label: string }[] = [
  { id: "none", label: "Pa link" },
  { id: "offers", label: "Faqja e ofertave" },
  { id: "offer", label: "Një ofertë" },
  { id: "bundle", label: "Një fletushkë" },
  { id: "business", label: "Një dyqan" },
];

const statusCopy: Record<AdminNotificationStatus, string> = {
  scheduled: "I planifikuar",
  sending: "Po dërgohet",
  sent: "U dërgua",
  cancelled: "U anulua",
  failed: "Dështoi",
};

const statusTone: Record<AdminNotificationStatus, string> = {
  scheduled: "bg-pending",
  sending: "bg-sunken text-ink",
  sent: "bg-accent",
  cancelled: "bg-sunken text-ink",
  failed: "bg-danger-soft",
};

function count(value: number, one: string, many: string): string {
  return `${value.toLocaleString("sq-AL")} ${value === 1 ? one : many}`;
}

/** Next full hour, local time, as the date field expects it. */
function nextFullHour(): string {
  const at = new Date();
  at.setHours(at.getHours() + 1, 0, 0, 0);
  return toDateTimeLocalValue(at);
}

function ChoiceGroup<Id extends string | null>({
  label,
  choices,
  value,
  onChange,
}: {
  label: string;
  choices: readonly { id: Id; label: string }[];
  value: Id;
  onChange: (value: Id) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {choices.map((choice) => {
        const selected = choice.id === value;
        return (
          <button
            key={String(choice.id)}
            type="button"
            role="radio"
            aria-checked={selected}
            className={selected ? chipOn : chipOff}
            onClick={() => onChange(choice.id)}
          >
            {choice.label}
          </button>
        );
      })}
    </div>
  );
}

function Section({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <div className="grid gap-3 border-t border-line pt-5">
      <div className="flex items-baseline justify-between gap-3">
        <p className={sectionTitle}>{title}</p>
        {aside ? <p className="m-0 text-xs text-muted">{aside}</p> : null}
      </div>
      {children}
    </div>
  );
}

/** Search public offers, flyers or shops (the same search as the newsletter). */
function PickSearch({
  kind,
  placeholder,
  excluded,
  disabled = false,
  onPick,
}: {
  kind: PickKind;
  placeholder: string;
  excluded: string[];
  disabled?: boolean;
  onPick: (item: NewsletterPick) => void;
}) {
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [open, setOpen] = useState(false);
  const picks = useNewsletterPicks(kind, debounced, open);
  const results = (picks.data ?? []).filter((item) => !excluded.includes(item.id));
  const showMenu = open && !disabled && (picks.isFetching || results.length > 0 || debounced !== "");

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(query.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [query]);

  return (
    <div className="relative">
      <input
        className={input()}
        value={query}
        disabled={disabled}
        placeholder={placeholder}
        aria-label={placeholder}
        onFocus={() => setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 150)}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
        }}
      />
      {showMenu ? (
        <ul className="absolute top-[calc(100%+6px)] right-0 left-0 z-30 m-0 max-h-56 list-none overflow-auto rounded-2xl border border-line bg-elevated p-1 shadow-[0_10px_28px_var(--color-shadow)]">
          {picks.isFetching && results.length === 0 ? <li className="px-3 py-2 text-sm text-muted">Duke kërkuar…</li> : null}
          {!picks.isFetching && results.length === 0 ? <li className="px-3 py-2 text-sm text-muted">Asgjë nuk u gjet.</li> : null}
          {results.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                className="grid w-full cursor-pointer rounded-lg border-0 bg-transparent px-3 py-2 text-left hover:bg-sunken"
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => {
                  onPick(item);
                  setQuery("");
                }}
              >
                <span className="truncate text-sm font-semibold">{item.title}</span>
                {item.detail !== "" ? <span className="truncate text-xs text-muted">{item.detail}</span> : null}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function PickedRow({ item, onRemove }: { item: { title: string; detail: string }; onRemove: () => void }) {
  return (
    <li className="flex items-center justify-between gap-3 rounded-lg border border-line bg-sunken px-3 py-2.5">
      <span className="min-w-0">
        <span className="block truncate text-sm font-semibold">{item.title}</span>
        {item.detail !== "" ? <span className="block truncate text-xs text-muted">{item.detail}</span> : null}
      </span>
      <Tooltip content="Hiq">
        <button type="button" className={iconButton} aria-label={`Hiq ${item.title}`} onClick={onRemove}>
          <CloseIcon fontSize="small" />
        </button>
      </Tooltip>
    </li>
  );
}

function CityChecklist({
  cities,
  selected,
  onChange,
}: {
  cities: { id: string; name: string }[];
  selected: string[];
  onChange: (ids: string[]) => void;
}) {
  const [filter, setFilter] = useState("");
  const fold = (value: string) => value.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("sq");
  const visible = cities.filter((city) => fold(city.name).includes(fold(filter.trim())));
  const full = selected.length >= NOTIFICATION_MAX_TARGETS;

  return (
    <div className="grid gap-2">
      <input
        className={input()}
        value={filter}
        placeholder="Kërko qytetin"
        aria-label="Kërko qytetin"
        onChange={(event) => setFilter(event.target.value)}
      />
      <ul className="m-0 grid max-h-56 list-none grid-cols-1 gap-1 overflow-auto rounded-2xl border border-line p-2 sm:grid-cols-2">
        {visible.map((city) => {
          const checked = selected.includes(city.id);
          return (
            <li key={city.id}>
              <label className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded-lg px-2 text-sm font-semibold text-ink hover:bg-sunken">
                <input
                  type="checkbox"
                  className={checkInput}
                  checked={checked}
                  disabled={!checked && full}
                  onChange={() =>
                    onChange(checked ? selected.filter((id) => id !== city.id) : [...selected, city.id])
                  }
                />
                {city.name}
              </label>
            </li>
          );
        })}
        {visible.length === 0 ? <li className="px-2 py-2 text-sm text-muted">Asnjë qytet me këtë emër.</li> : null}
      </ul>
    </div>
  );
}

/** Roughly how the push looks on a lock screen. */
function PushPreview({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-[1.6rem] border border-line bg-sunken p-3" aria-label="Pamja paraprake e njoftimit">
      <div className="rounded-2xl border border-line bg-elevated p-3 shadow-[0_6px_18px_var(--color-shadow)]">
        <div className="flex items-center gap-2 text-[0.6875rem] font-semibold tracking-[0.06em] text-muted uppercase">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icon.png" alt="" className="size-5 rounded-md" />
          <span className="flex-1">ZbritjaSot</span>
          <span className="normal-case tracking-normal">tani</span>
        </div>
        <p className="m-0 mt-2 line-clamp-1 text-sm font-bold text-ink">{title.trim() || "Titulli i njoftimit"}</p>
        <p className="m-0 mt-0.5 line-clamp-3 text-sm leading-snug text-ink/80">{body.trim() || "Teksti që shohin në telefon."}</p>
      </div>
    </div>
  );
}

function History() {
  const [page, setPage] = useState(1);
  const history = useNotificationHistory(page);
  const cancel = useCancelNotification();
  const [pendingCancel, setPendingCancel] = useState<AdminNotification | null>(null);
  const items = history.data?.data ?? [];

  return (
    <section className="mt-2">
      {history.isLoading ? (
        <AdminRowsSkeleton label="Duke ngarkuar njoftimet" rows={8} />
      ) : history.isError ? (
        <p className={panelLead}>{validationMessage(history.error, "Nuk mundëm t’i ngarkojmë njoftimet.")}</p>
      ) : items.length === 0 ? (
        <p className={panelLead}>Ende asnjë njoftim nga paneli.</p>
      ) : (
        <>
          <ul className="m-0 list-none p-0">
            {items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-start gap-x-4 gap-y-2 border-t border-line py-4">
                <span className={`${statusBadge} ${statusTone[item.status]}`}>{statusCopy[item.status]}</span>
                <div className="min-w-0 flex-1 basis-64">
                  <p className="m-0 font-bold text-ink">
                    {item.title}
                    {item.type === "promotion" ? <span className="ml-2 text-xs font-semibold text-muted">Promovim</span> : null}
                  </p>
                  <p className="m-0 mt-0.5 line-clamp-2 text-sm text-muted">{item.body}</p>
                  <p className="m-0 mt-1.5 text-xs text-muted">
                    {item.audience_label}
                    {" · "}
                    {item.status === "scheduled" && item.scheduled_at
                      ? `Planifikuar për ${formatDateTimeShortSq(item.scheduled_at)}`
                      : item.created_at
                        ? formatDateTimeShortSq(item.dispatched_at ?? item.created_at)
                        : ""}
                    {item.created_by ? ` · ${item.created_by.name}` : null}
                  </p>
                </div>
                {item.status === "scheduled" ? (
                  <button
                    type="button"
                    className={button({ variant: "secondary", size: "sm" })}
                    onClick={() => setPendingCancel(item)}
                  >
                    Anulo
                  </button>
                ) : item.status === "sent" || item.status === "sending" ? (
                  <dl className="m-0 grid grid-cols-4 gap-x-4 text-right text-xs text-muted">
                    {[
                      ["Marrës", item.stats.recipients],
                      ["Push", item.stats.push],
                      ["Arritën", item.stats.delivered],
                      ["Hapën", item.stats.opened],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <dt>{label}</dt>
                        <dd className="m-0 text-base font-bold text-ink">{Number(value).toLocaleString("sq-AL")}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
              </li>
            ))}
          </ul>
          <Pagination
            page={page}
            lastPage={history.data?.meta?.last_page ?? 1}
            total={history.data?.meta?.total ?? 0}
            perPage={NOTIFICATIONS_PAGE_SIZE}
            onPageChange={setPage}
          />
        </>
      )}

      <ConfirmModal
        open={pendingCancel !== null}
        danger
        title="Anulo njoftimin?"
        message={pendingCancel ? `“${pendingCancel.title}” nuk do të dërgohet.` : ""}
        confirmLabel="Anulo njoftimin"
        cancelLabel="Mbaje"
        pending={cancel.isPending}
        onConfirm={() => {
          if (pendingCancel) {
            cancel.mutate(pendingCancel.id, { onSettled: () => setPendingCancel(null) });
          }
        }}
        onClose={() => setPendingCancel(null)}
      />
    </section>
  );
}

export function AdminNotifications() {
  const options = useNotificationOptions();
  const compose = useComposeNotification();

  const tabsId = useId();
  const [tab, setTab] = useState<"compose" | "history">("compose");
  const [type, setType] = useState<ComposableNotificationType>("announcement");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [link, setLink] = useState<NotificationLink>({ kind: "none" });
  const [mode, setMode] = useState<AudienceMode>("all_devices");
  const [platform, setPlatform] = useState<NotificationPlatform | null>(null);
  const [cityIds, setCityIds] = useState<string[]>([]);
  const [shops, setShops] = useState<NewsletterPick[]>([]);
  const [later, setLater] = useState(false);
  const [scheduledAt, setScheduledAt] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  // What the dialog describes, frozen when it opens so the form can reset while it fades out.
  const [pending, setPending] = useState({ title: "", when: "", later: false, toEveryone: false, recipients: "" });
  const [typedConfirm, setTypedConfirm] = useState("");

  const audience = useMemo<NotificationAudience>(() => {
    if (mode === "devices_in_cities") {
      return { type: mode, city_ids: cityIds };
    }
    if (mode === "shop_followers") {
      return { type: mode, business_ids: shops.map((shop) => shop.id) };
    }
    return { type: "all_devices", platform };
  }, [mode, platform, cityIds, shops]);

  // Count recipients once the audience stops changing.
  const [debouncedAudience, setDebouncedAudience] = useState<NotificationAudience | null>(completeAudience(audience));
  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedAudience(completeAudience(audience)), 400);
    return () => window.clearTimeout(timer);
  }, [audience]);
  const estimate = useNotificationEstimate(type, debouncedAudience);

  const typeChoices = (options.data?.types ?? []).map((item) => ({ id: item.value, label: item.label }));
  const typeInfo = options.data?.types.find((item) => item.value === type);
  const limits = options.data?.limits;
  const limitReached = limits !== undefined && limits.used_today >= limits.daily;
  const toEveryone = audience.type === "all_devices";
  const recipients = estimate.data?.recipients ?? 0;
  const pickKind = link.kind === "offer" || link.kind === "bundle" || link.kind === "business" ? link.kind : null;

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setSuccess(null);
    const parsed = notificationComposeSchema.safeParse({ title, body, audience });
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Kontrollo fushat.");
      return;
    }
    if (link.kind !== "none" && link.kind !== "offers" && !("id" in link)) {
      setFormError("Zgjidh çfarë hap njoftimi, ose zgjidh “Pa link”.");
      return;
    }
    if (later) {
      const scheduleProblem = scheduleError(scheduledAt);
      if (scheduleProblem) {
        setFormError(scheduleProblem);
        return;
      }
    }
    if (limitReached) {
      setFormError(`Ke arritur kufirin prej ${limits.daily} njoftimesh në ditë. Provo nesër.`);
      return;
    }
    setFormError(null);
    setTypedConfirm("");
    setPending({
      title: title.trim(),
      when: later ? formatDateTimeShortSq(new Date(scheduledAt)) : "",
      later,
      toEveryone,
      recipients: estimate.data ? count(recipients, "marrës", "marrës") : "marrësit e zgjedhur",
    });
    setConfirming(true);
  };

  const send = () => {
    compose.mutate(
      {
        type,
        title: title.trim(),
        body: body.trim(),
        url: linkPath(link),
        audience,
        scheduled_at: later ? scheduledAt : null,
        ...(pending.toEveryone ? { confirm: typedConfirm.trim().toLocaleUpperCase("sq") } : {}),
      },
      {
        onSuccess: (created) => {
          setConfirming(false);
          setSuccess(
            created.status === "scheduled" && created.scheduled_at
              ? `U planifikua për ${formatDateTimeShortSq(created.scheduled_at)}.`
              : "Njoftimi po dërgohet.",
          );
          setTitle("");
          setBody("");
          setLink({ kind: "none" });
          setLater(false);
        },
        onError: (error) => {
          setConfirming(false);
          setFormError(validationMessage(error, "Nuk mundëm ta dërgojmë njoftimin."));
        },
      },
    );
  };

  if (options.isLoading) {
    return <AdminFormSkeleton />;
  }

  if (options.isError || !options.data) {
    return <p className={panelLead}>{validationMessage(options.error, "Nuk mundëm ta hapim faqen e njoftimeve.")}</p>;
  }

  return (
    <div>
      <h1 className={pageTitle}>Dërgo njoftime</h1>
      <p className={`${panelLead} mb-4 max-w-2xl`}>
        Shkruaj një njoftim për përdoruesit e aplikacionit. Ruhet te zilja në aplikacion dhe vjen si push te ata që i
        kanë lejuar. Orët e qetësisë (22:00–08:00) dhe kufijtë ditorë vlejnë edhe këtu.
      </p>

      <Tabs
        className="mb-6"
        label="Njoftimet"
        idPrefix={tabsId}
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "compose", label: "Shkruaj" },
          { id: "history", label: "Të dërguarat" },
        ]}
      />

      {tab === "history" ? (
        <TabPanel idPrefix={tabsId} id="history">
          <History />
        </TabPanel>
      ) : (
      <TabPanel idPrefix={tabsId} id="compose">
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.2fr)_minmax(18rem,0.8fr)]">
        <form id="notification-compose" className="grid gap-5" onSubmit={onSubmit} noValidate>
          {success ? (
            <p className="m-0 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-accent/40 bg-accent/10 px-3.5 py-2.5 text-sm font-semibold text-ink" role="status">
              {success}
              <button
                type="button"
                className="cursor-pointer border-0 bg-transparent p-0 text-sm font-bold text-ink underline underline-offset-2"
                onClick={() => setTab("history")}
              >
                Shiko te Të dërguarat
              </button>
            </p>
          ) : null}
          {formError ? (
            <p className={fieldError} role="alert">
              {formError}
            </p>
          ) : null}

          <div className="grid gap-3">
            <p className={sectionTitle}>Lloji</p>
            <ChoiceGroup label="Lloji" choices={typeChoices} value={type} onChange={setType} />
            {typeInfo ? <p className="m-0 text-sm text-muted">{typeInfo.description}</p> : null}
          </div>

          <Section title="Mesazhi">
            <label className={fieldLabel}>
              <span className="flex justify-between gap-3">
                Titulli
                <span className={title.length > NOTIFICATION_TITLE_MAX ? "text-danger" : ""}>
                  {title.length}/{NOTIFICATION_TITLE_MAX}
                </span>
              </span>
              <input
                className={input()}
                value={title}
                maxLength={NOTIFICATION_TITLE_MAX + 20}
                placeholder="Zbritje të reja në Prishtinë"
                onChange={(event) => {
                  setTitle(event.target.value);
                  setSuccess(null);
                }}
              />
            </label>
            <label className={fieldLabel}>
              <span className="flex justify-between gap-3">
                Teksti
                <span className={body.length > NOTIFICATION_BODY_MAX ? "text-danger" : ""}>
                  {body.length}/{NOTIFICATION_BODY_MAX}
                </span>
              </span>
              <textarea
                className={`${input({ multiline: true })} min-h-24 resize-y`}
                value={body}
                maxLength={NOTIFICATION_BODY_MAX + 50}
                placeholder="Një ose dy fjali. Telefoni shfaq rreth tri rreshta."
                onChange={(event) => setBody(event.target.value)}
              />
            </label>
          </Section>

          <Section title="Çfarë hap kur e prekin">
            <ChoiceGroup
              label="Çfarë hap njoftimi"
              choices={linkChoices}
              value={link.kind}
              onChange={(kind) => setLink(kind === "none" || kind === "offers" ? { kind } : ({ kind } as NotificationLink))}
            />
            {pickKind && "id" in link ? (
              <ul className="m-0 grid list-none gap-2 p-0">
                <PickedRow item={link} onRemove={() => setLink({ kind: pickKind } as NotificationLink)} />
              </ul>
            ) : pickKind ? (
              <PickSearch
                key={pickKind}
                kind={pickKind}
                excluded={[]}
                placeholder={pickKind === "offer" ? "Kërko ofertën" : pickKind === "bundle" ? "Kërko fletushkën" : "Kërko dyqanin"}
                onPick={(item) => setLink({ kind: pickKind, ...item })}
              />
            ) : null}
          </Section>

          <Section
            title="Kujt i shkon"
            aside={
              debouncedAudience === null
                ? undefined
                : estimate.isFetching && !estimate.data
                  ? "Duke llogaritur…"
                  : estimate.data
                    ? `${count(estimate.data.recipients, "marrës", "marrës")} · ${count(estimate.data.push, "me push", "me push")}`
                    : undefined
            }
          >
            <ChoiceGroup label="Kujt i shkon" choices={audienceModes} value={mode} onChange={setMode} />
            {mode === "all_devices" ? (
              <ChoiceGroup label="Platforma" choices={platformChoices} value={platform} onChange={setPlatform} />
            ) : null}
            {mode === "devices_in_cities" ? (
              <>
                <p className="m-0 text-sm text-muted">
                  Përdoruesit që i kanë zgjedhur këto qytete te Cilësimet › Njoftimet.
                </p>
                <CityChecklist cities={options.data.cities} selected={cityIds} onChange={setCityIds} />
              </>
            ) : null}
            {mode === "shop_followers" ? (
              <>
                <PickSearch
                  kind="business"
                  placeholder="Kërko dyqanin"
                  excluded={shops.map((shop) => shop.id)}
                  disabled={shops.length >= NOTIFICATION_MAX_TARGETS}
                  onPick={(item) => setShops([...shops, item])}
                />
                {shops.length > 0 ? (
                  <ul className="m-0 grid list-none gap-2 p-0">
                    {shops.map((shop) => (
                      <PickedRow key={shop.id} item={shop} onRemove={() => setShops(shops.filter((entry) => entry.id !== shop.id))} />
                    ))}
                  </ul>
                ) : (
                  <p className="m-0 text-sm text-muted">Përfshin edhe ndjekësit e degëve të dyqanit.</p>
                )}
              </>
            ) : null}
          </Section>

          <Section title="Kur">
            <ChoiceGroup
              label="Kur"
              choices={[
                { id: "now", label: "Tani" },
                { id: "later", label: "Planifiko" },
              ]}
              value={later ? "later" : "now"}
              onChange={(value) => {
                const next = value === "later";
                setLater(next);
                if (next && scheduledAt === "") {
                  setScheduledAt(nextFullHour());
                }
              }}
            />
            {later ? (
              <div className="max-w-sm">
                <DateTimeField
                  variant="card"
                  caption="Dërgohet (ora e Kosovës)"
                  value={scheduledAt}
                  onChange={setScheduledAt}
                  aria-label="Data dhe ora e dërgimit"
                />
              </div>
            ) : null}
          </Section>
        </form>

        <aside className="grid gap-4 xl:sticky xl:top-4">
          <p className="m-0 text-xs font-bold tracking-[0.14em] text-muted uppercase">Pamja paraprake</p>
          <PushPreview title={title} body={body} />
          {type === "promotion" ? (
            <p className="m-0 text-sm text-muted">Promovimet arrijnë vetëm te ata që i kanë aktivizuar.</p>
          ) : null}
          <div className="grid gap-1 border-t border-line pt-4 text-sm">
            <p className="m-0 font-semibold">
              {debouncedAudience === null
                ? "Zgjidh kujt i shkon"
                : estimate.data
                  ? count(recipients, "marrës", "marrës")
                  : "Duke llogaritur…"}
            </p>
            {estimate.data ? (
              <p className="m-0 text-muted">
                {count(estimate.data.push, "merr push", "marrin push")}; të tjerët e shohin vetëm te zilja.
              </p>
            ) : null}
            {limits ? (
              <p className={`m-0 mt-2 ${limitReached ? "font-semibold text-danger" : "text-muted"}`}>
                Sot: {limits.used_today} nga {limits.daily} njoftime
              </p>
            ) : null}
          </div>
          <button
            className={button()}
            type="submit"
            form="notification-compose"
            disabled={compose.isPending || limitReached}
          >
            {later ? "Planifiko njoftimin" : "Dërgo njoftimin"}
          </button>
        </aside>
      </div>
      </TabPanel>
      )}

      <Modal
        open={confirming}
        title={pending.later ? "Planifiko njoftimin?" : "Dërgo njoftimin?"}
        onClose={compose.isPending ? () => undefined : () => setConfirming(false)}
        footer={
          <>
            <button
              type="button"
              className={button({ variant: "secondary" })}
              onClick={() => setConfirming(false)}
              disabled={compose.isPending}
            >
              Anulo
            </button>
            <button
              type="button"
              className={button()}
              onClick={send}
              disabled={compose.isPending || (pending.toEveryone && !confirmsSendToAll(typedConfirm))}
            >
              {compose.isPending ? "Duke u kryer…" : pending.later ? "Planifiko" : "Dërgo"}
            </button>
          </>
        }
      >
        <div className="grid gap-3">
          <p className="m-0 leading-relaxed text-muted">
            {pending.later
              ? `“${pending.title}” shkon te ${pending.recipients} më ${pending.when}. Deri atëherë mund ta anulosh te Të dërguarat.`
              : `“${pending.title}” shkon menjëherë te ${pending.recipients}. Pasi dërgohet, nuk mund të kthehet.`}
          </p>
          {pending.toEveryone ? (
            <label className={fieldLabel}>
              <span>
                Shkruaj <strong className="text-ink">{NOTIFICATION_CONFIRM_WORD}</strong> për ta dërguar te të gjithë
              </span>
              <input
                className={input()}
                value={typedConfirm}
                autoComplete="off"
                onChange={(event) => setTypedConfirm(event.target.value)}
              />
            </label>
          ) : null}
        </div>
      </Modal>
    </div>
  );
}
