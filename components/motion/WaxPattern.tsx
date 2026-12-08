/**
 * Motif géométrique discret inspiré du pagne / wax en SVG inline (opacité 5 %).
 * Ultra-léger (< 1 Ko) pour préserver les performances 3G/4G.
 */
export function WaxPattern({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full opacity-[0.05] ${className}`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern
          id="wax-motif"
          width="64"
          height="64"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M32 4 L60 32 L32 60 L4 32 Z"
            fill="none"
            stroke="#F5EBDD"
            strokeWidth="1.2"
          />
          <circle
            cx="32"
            cy="32"
            r="8"
            fill="none"
            stroke="#E8742C"
            strokeWidth="1.2"
          />
          <path
            d="M0 32 H12 M52 32 H64 M32 0 V12 M32 52 V64"
            stroke="#F5EBDD"
            strokeWidth="1"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#wax-motif)" />
    </svg>
  );
}
