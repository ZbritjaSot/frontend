"use client";

import { CloseIcon, NotificationsOutlinedIcon } from "@/components/ui/icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Spinner } from "@/components/ui/Spinner";
import type { InboxNotification } from "@/features/notifications/accountApi";
import { dashboardPath, inboxTimeLabel, unreadBadge } from "@/features/notifications/inbox";
import { useAccountInbox, useAccountInboxActions, useAccountUnreadCount } from "@/hooks/useAccountNotifications";
import { useMe } from "@/hooks/useAuth";
import { validationMessage } from "@/lib/api";

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

/**
 * Bell with the unread count for the signed-in staff account, opening its inbox.
 * The same notifications reach business owners as push on the app.
 */
export function NotificationBell({ settingsHref }: { settingsHref: string }) {
  const { data: user } = useMe();
  const [open, setOpen] = useState(false);
  const unread = useAccountUnreadCount(Boolean(user));
  const badge = unreadBadge(unread.data ?? 0);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const close = () => {
    setOpen(false);
    buttonRef.current?.focus();
  };

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={`relative inline-flex size-11 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border border-line bg-transparent text-ink hover:border-accent/45 ${focusRing}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={badge ? `Njoftimet, ${unread.data} të palexuara` : "Njoftimet"}
        onClick={() => setOpen((current) => !current)}
      >
        <NotificationsOutlinedIcon fontSize="small" />
        {badge ? (
          <span className="absolute -top-1.5 -right-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-elevated bg-accent px-1 text-[0.6875rem] leading-none font-extrabold text-on-accent">
            {badge}
          </span>
        ) : null}
      </button>
      {/* The sidebar is transformed, which would trap a fixed panel inside it; render on the body. */}
      {open ? createPortal(<InboxPanel id={panelId} settingsHref={settingsHref} onClose={close} />, document.body) : null}
    </>
  );
}

function InboxPanel({ id, settingsHref, onClose }: { id: string; settingsHref: string; onClose: () => void }) {
  const router = useRouter();
  const inbox = useAccountInbox(true);
  const { read, readAll, dismiss } = useAccountInboxActions();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const onCloseRef = useRef(onClose);
  const items = inbox.data?.pages.flatMap((page) => page.data) ?? [];
  const unreadCount = inbox.data?.pages[0]?.meta.unread_count ?? 0;

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Focus the panel once when it opens; Escape closes it.
  useEffect(() => {
    headingRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const openItem = (item: InboxNotification) => {
    read.mutate({ id: item.id, opened: true });
    const path = dashboardPath(item.url);
    if (path) {
      router.push(path);
      onClose();
    }
  };

  return (
    <>
      <button
        type="button"
        className="fixed inset-0 z-[45] cursor-default border-0 bg-transparent p-0"
        aria-label="Mbyll njoftimet"
        tabIndex={-1}
        onClick={onClose}
      />
      <div
        id={id}
        role="dialog"
        aria-modal="false"
        aria-labelledby={`${id}-title`}
        className="fixed inset-x-3 top-[4.5rem] z-50 flex max-h-[min(36rem,calc(100dvh-6rem))] flex-col overflow-hidden rounded-2xl border border-line bg-elevated shadow-[0_18px_48px_var(--color-shadow)] lg:top-6 lg:right-auto lg:left-[18.25rem] lg:w-[26rem]"
      >
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <h2 id={`${id}-title`} ref={headingRef} tabIndex={-1} className="m-0 text-base font-extrabold tracking-[-0.02em] outline-none">
            Njoftimet
          </h2>
          <div className="flex items-center gap-1">
            {unreadCount > 0 ? (
              <button
                type="button"
                className={`cursor-pointer rounded-lg border-0 bg-transparent px-2 py-1.5 text-xs font-bold text-muted hover:text-ink ${focusRing}`}
                onClick={() => readAll.mutate()}
              >
                Shëno të gjitha si të lexuara
              </button>
            ) : null}
            <button
              type="button"
              className={`inline-flex size-9 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-muted hover:text-ink ${focusRing}`}
              aria-label="Mbyll"
              onClick={onClose}
            >
              <CloseIcon fontSize="small" />
            </button>
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {inbox.isLoading ? (
            <div className="p-5">
              <Spinner label="Duke ngarkuar njoftimet" />
            </div>
          ) : inbox.isError ? (
            <p className="m-0 p-5 text-sm text-muted">{validationMessage(inbox.error, "Nuk mundëm t’i ngarkojmë njoftimet.")}</p>
          ) : items.length === 0 ? (
            <div className="px-5 py-8 text-center">
              <p className="m-0 font-bold text-ink">Asnjë njoftim ende</p>
              <p className="m-0 mt-1 text-sm text-muted">Këtu shfaqen miratimet, kërkesat dhe kujtesat për llogarinë tënde.</p>
            </div>
          ) : (
            <ul className="m-0 list-none p-0">
              {items.map((item) => {
                const unread = item.read_at === null;
                return (
                  <li key={item.id} className="group relative flex border-b border-line last:border-b-0">
                    <button
                      type="button"
                      className={`flex min-w-0 flex-1 cursor-pointer items-start gap-3 border-0 bg-transparent px-4 py-3 pr-11 text-left hover:bg-sunken ${focusRing}`}
                      onClick={() => openItem(item)}
                    >
                      <span
                        aria-hidden
                        className={`mt-1.5 size-2 shrink-0 rounded-full ${unread ? "bg-accent" : "bg-transparent"}`}
                      />
                      <span className="min-w-0">
                        <span className={`block text-sm ${unread ? "font-extrabold text-ink" : "font-semibold text-ink/85"}`}>
                          {unread ? <span className="sr-only">I palexuar: </span> : null}
                          {item.title}
                        </span>
                        <span className="mt-0.5 block line-clamp-2 text-sm text-muted">{item.body}</span>
                        <span className="mt-1 block text-xs text-muted">{inboxTimeLabel(item.created_at)}</span>
                      </span>
                    </button>
                    <button
                      type="button"
                      className={`absolute top-2.5 right-2 inline-flex size-8 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent text-muted opacity-70 hover:text-ink hover:opacity-100 ${focusRing}`}
                      aria-label={`Fshi njoftimin: ${item.title}`}
                      onClick={() => dismiss.mutate(item.id)}
                    >
                      <CloseIcon fontSize="small" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {inbox.hasNextPage ? (
            <div className="p-3">
              <button
                type="button"
                className={`w-full cursor-pointer rounded-lg border border-line bg-transparent py-2 text-sm font-bold text-ink hover:border-accent/45 disabled:opacity-60 ${focusRing}`}
                disabled={inbox.isFetchingNextPage}
                onClick={() => void inbox.fetchNextPage()}
              >
                {inbox.isFetchingNextPage ? "Duke ngarkuar…" : "Shfaq më të vjetrat"}
              </button>
            </div>
          ) : null}
        </div>

        <div className="border-t border-line px-4 py-2.5">
          <Link href={settingsHref} className={`text-sm font-semibold text-muted hover:text-ink ${focusRing}`} onClick={onClose}>
            Cilësimet e njoftimeve
          </Link>
        </div>
      </div>
    </>
  );
}
