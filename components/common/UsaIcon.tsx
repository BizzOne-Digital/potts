/** Outline of the contiguous United States, drawn to match the Lucide icon style. */
export function UsaIcon({ className, strokeWidth = 1.35 }: { className?: string; strokeWidth?: number }) {
  return (
    <svg viewBox="-0.5 -0.5 48.5 27" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinejoin="round" className={className} aria-hidden>
      <path d="M0.7 1.6L2.1 1.8L2.2 1.0L24.3 1.0L24.8 1.3L26.9 1.7L28.8 2.0L27.8 3.1L30.1 2.7L32.6 3.5L31.0 4.2L30.2 6.5L30.7 8.3L31.4 7.5L31.5 5.4L32.6 4.2L33.8 5.0L33.6 6.2L34.5 6.6L33.9 8.0L35.5 8.2L37.3 7.2L37.3 6.7L39.4 6.5L40.5 5.0L43.4 5.0L44.2 3.7L45.1 2.6L46.1 2.8L46.7 5.0L44.5 6.2L43.9 7.4L44.5 8.3L42.7 8.8L41.3 9.5L40.6 10.9L39.8 12.6L39.9 14.6L38.3 15.9L37.0 17.0L35.5 18.5L35.4 20.0L36.4 23.0L36.1 24.8L35.1 24.0L34.3 22.0L33.4 20.0L32.2 20.3L30.5 19.7L29.0 19.8L29.0 20.8L27.3 20.5L25.1 20.4L22.9 22.0L22.6 24.1L21.1 23.4L19.5 20.3L18.1 21.0L16.8 20.2L15.3 18.3L13.9 18.6L11.7 18.6L8.6 17.4L6.8 17.5L5.8 16.0L4.0 15.4L2.6 12.5L1.0 9.7L1.1 7.0Z" />
    </svg>
  );
}
