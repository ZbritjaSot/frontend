import { Tooltip } from "@/components/ui/Tooltip";
import { HIDDEN_HINT, HIDDEN_LABEL } from "@/features/offers/status";
import { statusBadge } from "@/lib/ui";

/** Shown beside the status badge once a business hides an offer/flyer. */
export function HiddenBadge({ hint = HIDDEN_HINT, className = "" }: { hint?: string; className?: string }) {
  return (
    <Tooltip content={hint} className={`w-fit self-center ${className}`}>
      <span className={`${statusBadge} mt-0! bg-ink text-canvas`}>{HIDDEN_LABEL}</span>
    </Tooltip>
  );
}
