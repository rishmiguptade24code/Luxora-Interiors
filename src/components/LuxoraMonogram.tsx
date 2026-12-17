export function LuxoraMonogram({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <linearGradient id="luxGold" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E8C77E" />
          <stop offset="50%" stopColor="#C99A42" />
          <stop offset="100%" stopColor="#9A7022" />
        </linearGradient>
      </defs>
      <rect x="3" y="3" width="58" height="58" rx="4" stroke="url(#luxGold)" strokeWidth="1.5" fill="#050705" />
      <rect x="7" y="7" width="50" height="50" rx="2" stroke="url(#luxGold)" strokeWidth="0.6" strokeOpacity="0.55" />
      {/* L letterform */}
      <path
        d="M20 19V43H33"
        stroke="url(#luxGold)"
        strokeWidth="2.6"
        strokeLinecap="square"
      />
      {/* I letterform */}
      <path
        d="M41 19V43M37 19H45M37 43H45"
        stroke="url(#luxGold)"
        strokeWidth="2.4"
        strokeLinecap="square"
      />
    </svg>
  );
}
