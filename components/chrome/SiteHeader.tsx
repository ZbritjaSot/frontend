"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { usePathname } from "next/navigation";
import { LogoMark } from "@/components/brand/LogoMark";
import { Wordmark } from "@/components/brand/Wordmark";
import { NavIcon } from "@/components/chrome/NavIcon";
import { Tooltip } from "@/components/ui/Tooltip";
import { useFavorites } from "@/hooks/useFavorites";

const links = [
  { href: "/oferta", label: "Ofertat", match: "oferta" },
  { href: "/fletushka", label: "Fletushkat", match: "fletushka" },
  { href: "/biznese", label: "Partnerët", match: "biznese" },
] as const;

/** The 24/7 section is the highlighted pill (Partners used to be). */
const OPEN_ALL_HOURS_HREF = "/24-7";
const OPEN_ALL_HOURS_LABEL = "24/7";

const iconHit =
  "inline-flex size-10 items-center justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

export function SiteHeader() {
  const pathname = usePathname();
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const onSettings = pathname.startsWith("/cilesimet");
  const onFavorites = pathname.startsWith("/preferuarat");
  // useSyncExternalStore serves the server snapshot (empty) during hydration, so
  // count is 0 on the first client render and the badge only appears afterwards.
  const { count: favoritesCount } = useFavorites();
  const favoritesLabel =
    favoritesCount > 0 ? `Të preferuarat, ${favoritesCount}` : "Të preferuarat";

  useEffect(() => {
    if (!open) {
      return;
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function active(match: (typeof links)[number]["match"]): boolean {
    if (match === "oferta") {
      return (
        pathname === "/oferta" ||
        pathname.startsWith("/oferta/") ||
        pathname.startsWith("/offers")
      );
    }
    if (match === "biznese") {
      return pathname === "/biznese" || pathname.startsWith("/biznese/");
    }
    return (
      pathname === "/fletushka" ||
      pathname.startsWith("/fletushka/") ||
      pathname.startsWith("/dosje")
    );
  }

  const openAllHoursActive =
    pathname === OPEN_ALL_HOURS_HREF || pathname.startsWith(`${OPEN_ALL_HOURS_HREF}/`);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-chrome text-chrome-text backdrop-blur-md dark:border-white/8 dark:bg-chrome/90">
        <div className="relative z-10 mx-auto flex min-h-16 w-full max-w-7xl items-center gap-4 px-5 sm:gap-8 sm:px-8">
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
            aria-label="ZbritjaSot — kryefaqja"
            onClick={() => setOpen(false)}
          >
            <LogoMark size={34} priority />
            <Wordmark tone="chrome" className="text-xl" />
          </Link>

          <nav
            aria-label="Kryesore"
            className="hidden min-w-0 flex-1 items-center gap-5 overflow-x-auto [scrollbar-width:none] md:flex sm:gap-7 [&::-webkit-scrollbar]:hidden"
          >
            {links.map((link) => {
              const current = active(link.match);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={current ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={`inline-flex min-h-11 shrink-0 items-center border-b-2 text-sm font-semibold tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus ${
                    current
                      ? "border-accent text-chrome-text"
                      : "border-transparent text-chrome-muted hover:text-chrome-text"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <NavPill
              href={OPEN_ALL_HOURS_HREF}
              label={OPEN_ALL_HOURS_LABEL}
              active={openAllHoursActive}
              pulse={!openAllHoursActive}
              onNavigate={() => setOpen(false)}
            />
          </nav>

          <div className="ml-auto flex items-center gap-0.5 md:ml-0">
            <button
              type="button"
              className={`${iconHit} cursor-pointer text-chrome-text hover:bg-hover md:hidden`}
              aria-label={open ? "Mbyll menynë" : "Hap menynë"}
              aria-expanded={open}
              aria-controls={menuId}
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <CloseIcon /> : <MenuIcon />}
            </button>
            <Tooltip content={favoritesLabel}>
              <Link
                href="/preferuarat"
                aria-label={favoritesLabel}
                aria-current={onFavorites ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={`${iconHit} relative ${
                  onFavorites
                    ? "border border-line bg-elevated text-favorite"
                    : "text-chrome-text hover:bg-hover"
                }`}
              >
                <NavIcon name="favorites" filled={onFavorites} />
                {favoritesCount > 0 ? (
                  <span
                    aria-hidden="true"
                    data-testid="favorites-badge"
                    className="pointer-events-none absolute top-0.5 right-0 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 ring-2 ring-chrome text-[0.625rem] leading-none font-bold text-on-accent tabular-nums"
                  >
                    {favoritesCount > 99 ? "99+" : favoritesCount}
                  </span>
                ) : null}
              </Link>
            </Tooltip>
            <Tooltip content="Cilësimet">
              <Link
                href="/cilesimet"
                aria-label="Cilësimet"
                aria-current={onSettings ? "page" : undefined}
                onClick={() => setOpen(false)}
                className={`${iconHit} text-chrome-text ${
                  onSettings
                    ? "border border-line bg-elevated"
                    : "hover:bg-hover"
                }`}
              >
                <NavIcon name="settings" />
              </Link>
            </Tooltip>
          </div>
        </div>

        <div
          className={`relative z-10 grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none md:hidden ${
            open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="min-h-0 overflow-hidden">
            <nav
              id={menuId}
              aria-label="Kryesore, mobile"
              aria-hidden={open ? undefined : true}
              inert={open ? undefined : true}
              className="mx-auto flex w-full max-w-7xl flex-col px-5 pt-1 pb-4"
            >
              {links.map((link) => {
                const current = active(link.match);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={current ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className={`flex min-h-12 items-center border-b border-line/70 text-base font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus ${
                      current ? "text-chrome-text" : "text-chrome-muted"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <span className="flex flex-wrap gap-3 pt-3">
                <NavPill
                  href={OPEN_ALL_HOURS_HREF}
                  label={OPEN_ALL_HOURS_LABEL}
                  active={openAllHoursActive}
                  pulse={!openAllHoursActive}
                  onNavigate={() => setOpen(false)}
                />
              </span>
            </nav>
          </div>
        </div>
      </header>
      {/* Sibling of <header>: the header's backdrop-filter would otherwise become the containing
        block for this fixed layer and confine it to the header box. */}
      <div
        data-testid="nav-backdrop"
        aria-hidden="true"
        className={`fixed inset-0 z-30 bg-charcoal/45 transition-opacity duration-200 ease-out motion-reduce:transition-none md:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setOpen(false)}
      />
    </>
  );
}

function NavPill({
  href,
  label,
  active,
  pulse = false,
  onNavigate,
}: {
  href: string;
  label: string;
  active: boolean;
  pulse?: boolean;
  onNavigate: () => void;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      onClick={onNavigate}
      className={`group inline-flex min-h-9 w-fit shrink-0 items-center gap-2 rounded-full border px-3 text-[0.68rem] font-extrabold tracking-[0.14em] uppercase transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus sm:px-3.5 sm:tracking-[0.18em] ${
        active
          ? "border-accent bg-accent text-charcoal"
          : "border-accent/80 text-chrome-text hover:bg-accent hover:text-charcoal"
      }`}
    >
      <span
        aria-hidden
        className={`size-1.5 rounded-[2px] ${
          active
            ? "bg-charcoal"
            : pulse
              ? "bg-accent partner-dot-pulse group-hover:bg-charcoal group-hover:[animation:none]"
              : "bg-accent group-hover:bg-charcoal"
        }`}
      />
      {label}
    </Link>
  );
}

function MenuIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6" fill="none">
      <path
        d="M4 7h16M4 12h16M4 17h16"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-6" fill="none">
      <path
        d="M6 6l12 12M18 6 6 18"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
