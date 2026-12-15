import type { ReactNode } from "react";

/** Wraps a skeleton so screen readers hear one "loading" status instead of every bone. */
export function Busy({ label, className = "", children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <div role="status" aria-busy="true" aria-label={label} className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}
