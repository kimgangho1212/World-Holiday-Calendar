/** 지구본 로고 (공휴일을 뜻하는 빨간 점) */
export function Logo({ className = 'size-9' }: { className?: string }) {
  const id = 'whc-logo';
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id={`o${id}`} cx="36%" cy="30%" r="78%">
          <stop offset="0" stopColor="#7CC4FF" />
          <stop offset="1" stopColor="#1D4ED8" />
        </radialGradient>
        <clipPath id={`c${id}`}><circle cx="30" cy="32" r="26" /></clipPath>
      </defs>
      <circle cx="30" cy="32" r="26" fill={`url(#o${id})`} />
      <g clipPath={`url(#c${id})`} fill="#34A853">
        <path d="M13 15c6-4 13-5 17-2 3 3-1 6 2 9 3 2 5 0 6 4 1 5-4 6-7 8-3 3-1 7-5 8-4 1-5-4-6-7-1-4-6-5-7-8-1-5-3-8 0-12z" />
        <path d="M37 9c5 0 9 3 13 6 2 3-1 5-4 4-3-1-4 2-7 0s-5-2-5-6c0-2 1-4 3-4z" />
        <path d="M39 36c4-2 8-1 11 2 2 3 0 7-3 10s-6 5-9 3c-3-2 0-5-1-8s-1-5 2-7z" />
      </g>
      <circle cx="30" cy="32" r="26" fill="none" stroke="#0B3A8A" strokeOpacity=".3" strokeWidth="1.5" />
      <ellipse cx="22" cy="20" rx="8" ry="4.5" fill="#fff" opacity=".2" />
      <circle cx="52" cy="50" r="8" fill="#DC2626" stroke="#fff" strokeWidth="3" />
    </svg>
  );
}
