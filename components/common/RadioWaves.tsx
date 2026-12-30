/** Decorative signal arcs, matching the waves in the hero artwork. */
export function RadioWaves({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 300" fill="none" className={className} aria-hidden>
      {[90, 140, 190, 240, 290].map((r, index) => (
        <circle key={r} cx="300" cy="300" r={r} stroke="#6FA3D4" strokeOpacity={0.34 - index * 0.055} strokeWidth="1.5" />
      ))}
    </svg>
  );
}
