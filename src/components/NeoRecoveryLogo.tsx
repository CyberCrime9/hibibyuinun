// Logo SVG component for Neo Recovery — NR monogram lettermark
export default function NeoRecoveryLogo({ size = 40, className = '' }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Neo Recovery Logo"
    >
      {/* Backdrop — dark chamfered square */}
      <rect x="1" y="1" width="38" height="38" rx="6" fill="#0B1120" />
      <rect x="1" y="1" width="38" height="38" rx="6" stroke="#E5C07B" strokeWidth="1.2" strokeOpacity="0.6" />

      {/* Subtle diagonal grid accent */}
      <line x1="1" y1="1" x2="39" y2="39" stroke="#E5C07B" strokeWidth="0.35" strokeOpacity="0.08" />
      <line x1="39" y1="1" x2="1" y2="39" stroke="#E5C07B" strokeWidth="0.35" strokeOpacity="0.08" />

      {/* ── N letterform ── */}
      {/* Left vertical stroke */}
      <rect x="8" y="11" width="3.2" height="18" rx="0.5" fill="#E5C07B" />
      {/* Diagonal stroke of N */}
      <polygon points="8,11 11.2,11 19.4,25 19.4,29 16.2,29" fill="#E5C07B" />
      {/* Right vertical stroke of N (shared leading edge with R) */}
      <rect x="16.2" y="11" width="3.2" height="18" rx="0.5" fill="#E5C07B" />

      {/* ── R letterform (shares left stroke with N's right) ── */}
      {/* Top bowl of R */}
      <path
        d="M19.4 11 H27 Q31 11 31 15.5 Q31 20 27 20 H19.4 Z"
        fill="#E5C07B"
        opacity="1"
      />
      {/* Bowl cutout (negative space) */}
      <path
        d="M22.6 13.2 H26.2 Q28.2 13.2 28.2 15.5 Q28.2 17.8 26.2 17.8 H22.6 Z"
        fill="#0B1120"
      />
      {/* R leg diagonal */}
      <polygon points="22.6,20 25.8,20 32,29 28.4,29" fill="#E5C07B" />

      {/* Gold base accent line */}
      <rect x="8" y="31.5" width="24" height="1.2" rx="0.6" fill="#E5C07B" opacity="0.45" />
    </svg>
  );
}
