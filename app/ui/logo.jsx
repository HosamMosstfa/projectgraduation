export default function Logo({ size = 40, withText = true }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 11 }}>
      <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="SMARTPOOL logo">
        <defs>
          <linearGradient id="sp-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#0ea5b7" />
            <stop offset="1" stopColor="#0b5e8a" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="60" height="60" rx="16" fill="url(#sp-g)" />
        <path d="M10 40c6-6 12-6 18 0s12 6 18 0 8-5 8-5v9c-6 6-12 6-18 0s-12-6-18 0-8 5-8 5z" fill="#e8fbff" opacity=".95" />
        <path d="M10 50c6-6 12-6 18 0s12 6 18 0 8-5 8-5v4c0 7-5 13-13 13H23C16 62 10 56 10 49z" fill="#7fe7dc" opacity=".8" />
        <circle cx="32" cy="24" r="8" fill="none" stroke="#fff" strokeWidth="4" />
        <circle cx="32" cy="24" r="3" fill="#ffb454" />
        <path d="M14 12h8M42 12h8M14 36v-6M50 36v-6" stroke="#bff3ff" strokeWidth="3.4" strokeLinecap="round" />
      </svg>
      {withText ? (
        <span style={{ fontWeight: 900, letterSpacing: ".06em", fontSize: "1.05rem" }}>
          SMART<span style={{ color: "var(--accent2)" }}>POOL</span>
        </span>
      ) : null}
    </span>
  );
}
