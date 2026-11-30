/** 지구본 + 달력 결합 로고 (Global Atlas 팔레트) */
export function Logo({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="whc-logo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3b6bff" />
          <stop offset="1" stopColor="#1233a8" />
        </linearGradient>
      </defs>
      <rect x="3" y="6" width="34" height="31" rx="9" fill="url(#whc-logo)" />
      <rect x="11" y="2.5" width="3" height="7" rx="1.5" fill="#0b1530" />
      <rect x="26" y="2.5" width="3" height="7" rx="1.5" fill="#0b1530" />
      <circle cx="20" cy="22.5" r="9" fill="none" stroke="#fff" strokeWidth="1.8" />
      <ellipse cx="20" cy="22.5" rx="3.8" ry="9" fill="none" stroke="#fff" strokeWidth="1.5" />
      <path d="M11.3 19.8h17.4M11.3 25.2h17.4" stroke="#fff" strokeWidth="1.4" />
      <circle cx="31.5" cy="31.5" r="3.5" fill="#2dd4bf" stroke="#0b1530" strokeWidth="1" />
    </svg>
  );
}
