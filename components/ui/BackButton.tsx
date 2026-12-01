"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MouseEvent } from "react";
import { ArrowBackIcon } from "@/components/ui/icons";
import { canGoBackInApp } from "@/lib/navHistory";

const tones = {
  default: "text-muted hover:text-ink",
  /** On the forest flyer hero. */
  inverse: "text-ivory/75 hover:text-ivory",
} as const;

/**
 * Top-left "← Kthehu" for public pages. Returns to the page the visitor came
 * from inside the site; when they landed here directly (shared link, new tab,
 * another site) it opens `fallbackHref`, the page's parent section, instead of
 * leaving ZbritjaSot. Without JavaScript it is a plain link to the fallback.
 */
export function BackButton({
  fallbackHref,
  label = "Kthehu",
  tone = "default",
  className = "",
}: {
  fallbackHref: string;
  label?: string;
  tone?: keyof typeof tones;
  className?: string;
}) {
  const router = useRouter();

  function onClick(event: MouseEvent<HTMLAnchorElement>) {
    // Let modified clicks (new tab, etc.) open the fallback as a normal link.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    if (canGoBackInApp()) {
      event.preventDefault();
      router.back();
    }
  }

  return (
    <Link
      href={fallbackHref}
      onClick={onClick}
      data-testid="page-back"
      className={`-ml-1 inline-flex min-h-11 items-center gap-1.5 rounded-lg pr-2 pl-1 text-sm font-bold no-underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${tones[tone]} ${className}`}
    >
      <ArrowBackIcon fontSize="small" />
      <span>{label}</span>
    </Link>
  );
}
