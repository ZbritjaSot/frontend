import type { ReactNode } from "react";
import { Band } from "@/features/public/Frame";
import { kicker } from "@/features/public/tone";
import { BackButton } from "@/components/ui/BackButton";

export function InquiryPage({
  eyebrow = "Cilësimet",
  title,
  lead,
  aside,
  children,
}: {
  eyebrow?: string;
  title: string;
  lead: ReactNode;
  /** Optional secondary column / callouts under the lead. */
  aside?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Band pad="page">
      <div className="max-w-2xl">
        <BackButton fallbackHref="/cilesimet" />
        <p className={`${kicker} mt-8`}>{eyebrow}</p>
        <h1 className="m-0 mt-2 text-title-1">{title}</h1>
        <div className="mt-4 max-w-xl text-base leading-relaxed text-muted [&_p]:m-0 [&_p+p]:mt-3">
          {lead}
        </div>
        {aside ? <div className="mt-5">{aside}</div> : null}
        <div className="mt-8 sm:mt-10">{children}</div>
      </div>
    </Band>
  );
}
