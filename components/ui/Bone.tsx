/**
 * A pulsing placeholder block for loading states. Radius and tone default to the soft
 * `sunken` bone, but any `rounded-*` or `bg-*` class in `className` replaces them.
 */
export function Bone({ className = "" }: { className?: string }) {
  const radius = /\brounded-/.test(className) ? "" : "rounded-lg";
  const tone = /\bbg-/.test(className) ? "" : "bg-sunken";
  return (
    <div aria-hidden="true" className={["motion-safe:animate-pulse", radius, tone, className].filter(Boolean).join(" ")} />
  );
}
