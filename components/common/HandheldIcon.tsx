/** Handheld scanner, drawn to match the Lucide icon style. */
export function HandheldIcon({ className, strokeWidth = 1.7 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M9 7V1.5M14.5 7V5" />
      <rect x="6.5" y="7" width="11" height="15.5" rx="2" />
      <path d="M9.5 10h5v3.5h-5zM9.5 16.75h.01M12 16.75h.01M14.5 16.75h.01M9.5 19.5h.01M12 19.5h.01M14.5 19.5h.01" />
    </svg>
  );
}
