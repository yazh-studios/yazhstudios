/* Shows a real photograph when a URL is supplied, otherwise a quiet basalt placeholder so layouts can be judged before photography is ready. */

const SHAPES = [
  // stepped tower
  <g key="a" fill="none" stroke="#c0763f" strokeWidth="1.2">
    <rect x="42" y="78" width="36" height="8" />
    <rect x="46" y="68" width="28" height="8" />
    <rect x="50" y="58" width="20" height="8" />
    <rect x="54" y="48" width="12" height="8" />
    <path d="M60 48 L60 38" />
  </g>,
  // concentric loops
  <g key="b" fill="none" stroke="#c0763f" strokeWidth="1.2">
    <circle cx="60" cy="62" r="26" />
    <circle cx="60" cy="62" r="17" />
    <circle cx="60" cy="62" r="8" />
  </g>,
  // arch
  <g key="c" fill="none" stroke="#c0763f" strokeWidth="1.2">
    <path d="M38 86 V56 A22 22 0 0 1 82 56 V86 Z" />
    <path d="M48 86 V58 A12 12 0 0 1 72 58 V86" />
  </g>,
  // curved body
  <g key="d" fill="none" stroke="#c0763f" strokeWidth="1.2">
    <path d="M44 86 C30 60, 56 40, 76 42 C84 43, 84 54, 74 56 C58 58, 60 76, 76 86 Z" />
  </g>,
];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

export default function Art({
  src,
  alt,
  seed,
  priority = false,
  className = "",
}: {
  src?: string;
  alt: string;
  seed: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div className={`art ${className}`}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} loading={priority ? "eager" : "lazy"} decoding="async" />
      ) : (
        <>
          <svg viewBox="0 0 120 120" role="img" aria-label={`${alt} (photograph coming soon)`} preserveAspectRatio="xMidYMid meet">
            {SHAPES[hash(seed) % SHAPES.length]}
          </svg>
          <span className="note">Photograph coming</span>
        </>
      )}
    </div>
  );
}
