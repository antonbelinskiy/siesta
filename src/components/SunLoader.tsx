type Props = {
  /** Shown under the mark and read out by screen readers. */
  label: string;
  className?: string;
};

// Ray angles in degrees, left to right; 0 points straight up.
const RAYS = [-65, -32.5, 0, 32.5, 65];

/**
 * Loading indicator in the shape of the logo's mark: the sun's rays light up
 * one after another over the wave.
 */
export function SunLoader({ label, className = "" }: Props) {
  return (
    <div
      role="status"
      className={`flex flex-col items-center justify-center gap-4 text-gold-500 ${className}`}
    >
      <svg
        aria-hidden
        viewBox="0 0 120 84"
        className="h-16 w-auto"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      >
        {RAYS.map((angle, index) => (
          <line
            key={angle}
            x1="60"
            y1="24"
            x2="60"
            y2="12"
            transform={`rotate(${angle} 60 56)`}
            className="sun-loader-ray"
            style={{ animationDelay: `${index * 140}ms` }}
          />
        ))}
        <path d="M36 56a24 24 0 0 1 48 0" />
        <path
          d="M12 70c16-9 30 7 48 0s30-9 48-2"
          className="sun-loader-wave"
        />
      </svg>
      <span className="font-label text-sm font-semibold tracking-[0.04em] text-navy-800">
        {label}
      </span>
    </div>
  );
}
