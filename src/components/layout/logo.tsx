/** 지구본 + 달력 결합 로고 */
export function Logo({ className = 'size-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" focusable="false">
      <rect x="3" y="6" width="34" height="31" rx="6" fill="#2563EB" />
      <rect x="3" y="6" width="34" height="9" rx="6" fill="#0F172A" />
      <rect x="3" y="11" width="34" height="4" fill="#0F172A" />
      <rect x="11" y="2.5" width="3" height="7" rx="1.5" fill="#0F172A" />
      <rect x="26" y="2.5" width="3" height="7" rx="1.5" fill="#0F172A" />
      <circle cx="20" cy="26" r="8.5" fill="none" stroke="#fff" strokeWidth="1.8" />
      <ellipse cx="20" cy="26" rx="3.6" ry="8.5" fill="none" stroke="#fff" strokeWidth="1.5" />
      <path d="M11.8 23.5h16.4M11.8 28.5h16.4" stroke="#fff" strokeWidth="1.4" />
      <circle cx="31" cy="31" r="3" fill="#DC2626" />
    </svg>
  );
}
