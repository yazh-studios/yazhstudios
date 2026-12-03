/* Layered SVG street scene: a Chola-style town at dusk. Pure shapes, no images, so it stays light and sharp.
   Layers are separate <svg>s so the hero can move them at different speeds (parallax). */

function Gopuram({ cx, base, w, h, tiers, fill, glow }: { cx: number; base: number; w: number; h: number; tiers: number; fill: string; glow?: string }) {
  const th = h / tiers;
  const parts: React.ReactNode[] = [];
  for (let i = 0; i < tiers; i++) {
    const tw = w * (1 - i * (0.78 / tiers));
    const y = base - (i + 1) * th;
    parts.push(<rect key={`t${i}`} x={cx - tw / 2} y={y} width={tw} height={th - 2} fill={fill} />);
    parts.push(<rect key={`c${i}`} x={cx - tw / 2 - 5} y={y + th - 6} width={tw + 10} height={4} fill={fill} />);
    if (glow) {
      const n = Math.max(1, Math.floor(tw / 34));
      for (let k = 0; k < n; k++) {
        const wx = cx - tw / 2 + ((k + 0.5) * tw) / n - 3;
        parts.push(<rect key={`w${i}-${k}`} x={wx} y={y + th * 0.28} width={6} height={th * 0.38} rx={3} fill={glow} opacity={0.75} />);
      }
    }
  }
  const topY = base - h;
  const topW = w * (1 - 0.78);
  parts.push(<path key="roof" d={`M${cx - topW / 2 - 4} ${topY} Q${cx} ${topY - 34} ${cx + topW / 2 + 4} ${topY} Z`} fill={fill} />);
  [-1, 0, 1].forEach((k) => parts.push(<ellipse key={`k${k}`} cx={cx + k * topW * 0.3} cy={topY - 24} rx={3} ry={7} fill={fill} />));
  parts.push(<rect key="mast" x={cx - 1} y={topY - 44} width={2} height={20} fill={fill} />);
  return <g>{parts}</g>;
}

function Pillars({ x, y, count, gap, h, fill }: { x: number; y: number; count: number; gap: number; h: number; fill: string }) {
  return (
    <g fill={fill}>
      <rect x={x - 8} y={y - h - 10} width={count * gap + 16} height={12} />
      <rect x={x - 14} y={y - h - 20} width={count * gap + 28} height={10} />
      {Array.from({ length: count + 1 }).map((_, i) => (
        <rect key={i} x={x + i * gap - 5} y={y - h} width={10} height={h} />
      ))}
    </g>
  );
}

const common = { viewBox: "0 0 1440 520", preserveAspectRatio: "xMidYMax slice", "aria-hidden": true as const, focusable: false as const };

export function SkySvg() {
  return (
    <svg {...common} className="sl sl-sky">
      <defs>
        <radialGradient id="sun" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffd98a" stopOpacity="0.95" />
          <stop offset="0.35" stopColor="#f0a24c" stopOpacity="0.55" />
          <stop offset="1" stopColor="#f0a24c" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="1040" cy="300" r="260" fill="url(#sun)" />
      <circle cx="1040" cy="300" r="46" fill="#ffe3a6" />
      {[[120, 60], [260, 120], [420, 40], [560, 96], [700, 30], [820, 80], [1240, 50], [1330, 130], [90, 170], [640, 160]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 1.6 : 1} fill="#fff2d0" opacity={0.7} />
      ))}
    </svg>
  );
}

export function FarSvg() {
  const fill = "#6a4350";
  return (
    <svg {...common} className="sl sl-far">
      <path d="M0 440 Q180 380 360 430 T720 420 T1080 430 T1440 410 V520 H0Z" fill="#7a4d52" opacity={0.6} />
      <Gopuram cx={210} base={450} w={110} h={150} tiers={5} fill={fill} />
      <Gopuram cx={620} base={450} w={90} h={120} tiers={4} fill={fill} />
      <Gopuram cx={1330} base={450} w={100} h={140} tiers={5} fill={fill} />
    </svg>
  );
}

export function MidSvg() {
  const fill = "#3a2321";
  return (
    <svg {...common} className="sl sl-mid">
      <Gopuram cx={1040} base={470} w={250} h={330} tiers={7} fill={fill} glow="#f2b45e" />
      <Pillars x={760} y={470} count={5} gap={44} h={64} fill={fill} />
      <Pillars x={1200} y={470} count={5} gap={44} h={64} fill={fill} />
      <Gopuram cx={430} base={470} w={150} h={190} tiers={5} fill={fill} glow="#f2b45e" />
      <rect x={0} y={462} width={1440} height={60} fill={fill} />
    </svg>
  );
}

export function NearSvg() {
  const soot = "#1c130d";
  const lamp = (x: number, y: number, k: number) => (
    <g key={x}>
      <circle cx={x} cy={y - 14} r={30} fill="url(#lampg)" className="lamp-glow" style={{ animationDelay: `${k * 0.7}s` }} />
      <rect x={x - 2} y={y - 6} width={4} height={60} fill={soot} />
      <path d={`M${x - 7} ${y - 6} h14 l-3 -14 h-8Z`} fill={soot} />
      <ellipse cx={x} cy={y - 14} rx={3} ry={5} fill="#ffd27a" />
    </g>
  );
  const stall = (x: number, w: number, c1: string, c2: string) => (
    <g key={x}>
      <rect x={x} y={400} width={4} height={80} fill={soot} />
      <rect x={x + w - 4} y={400} width={4} height={80} fill={soot} />
      {Array.from({ length: 6 }).map((_, i) => (
        <path key={i} d={`M${x + (i * w) / 6} 396 h${w / 6} l-4 26 h-${w / 6 - 8}Z`} fill={i % 2 ? c1 : c2} />
      ))}
      <rect x={x + 6} y={448} width={w - 12} height={32} fill={soot} />
      {[0, 1, 2, 3].map((i) => (
        <ellipse key={i} cx={x + 16 + i * ((w - 32) / 3)} cy={444} rx={7} ry={9} fill={i % 2 ? "#b36a35" : "#8f4220"} />
      ))}
    </g>
  );
  return (
    <svg {...common} className="sl sl-near">
      <defs>
        <radialGradient id="lampg" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffd27a" stopOpacity="0.9" />
          <stop offset="1" stopColor="#f4b04e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d="M0 480 H1440 V520 H0Z" fill={soot} />
      {stall(70, 190, "#9b2c1c", "#d99a2b")}
      {stall(1130, 210, "#2b4a63", "#d99a2b")}
      {lamp(340, 410, 0)}
      {lamp(560, 410, 1)}
      {lamp(900, 410, 2)}
      {lamp(1090, 410, 3)}
      <path d="M0 512 Q720 488 1440 512 V520 H0Z" fill="#2a1a10" />
    </svg>
  );
}

/* Life on the street: a bullock cart crossing slowly, and birds against the dusk sky. Animated with CSS only (see globals.css). */
export function RoamersSvg() {
  const dark = "#120b07";
  const bird = (x: number, y: number, d: number) => (
    <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
      <g className="flap" style={{ animationDelay: `${d}s` }}>
        <path d="M0 0 q6 -7 12 0 q6 -7 12 0" fill="none" stroke="#2a1a1f" strokeWidth={1.8} strokeLinecap="round" />
      </g>
    </g>
  );
  return (
    <svg {...common} className="sl sl-roam">
      <defs>
        <radialGradient id="lampc" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffd27a" stopOpacity="0.9" />
          <stop offset="1" stopColor="#f4b04e" stopOpacity="0" />
        </radialGradient>
      </defs>

      <g transform="translate(0 250)"><g className="flock f1">{[bird(0, 0, 0), bird(34, 14, 0.15), bird(64, -6, 0.3), bird(96, 16, 0.05)]}</g></g>
      <g transform="translate(0 330)"><g className="flock f2">{[bird(0, 0, 0.1), bird(28, 12, 0.35), bird(58, 2, 0.2)]}</g></g>

      <g transform="translate(0 478)">
        <g className="cart">
          <g className="bob">
            {/* canopy, bed, pole */}
            <path d="M4 -38 Q50 -92 96 -38 Z" fill={dark} />
            <rect x={0} y={-38} width={100} height={8} fill={dark} />
            <rect x={96} y={-33} width={46} height={3} fill={dark} transform="rotate(-8 96 -33)" />
            {/* driver */}
            <circle cx={30} cy={-46} r={4.5} fill="#2a1a1f" />
            {/* bullock */}
            <ellipse cx={166} cy={-34} rx={24} ry={12} fill={dark} />
            <circle cx={152} cy={-45} r={7} fill={dark} />
            <path d="M184 -40 L204 -34 L202 -26 L184 -26 Z" fill={dark} />
            <path d="M196 -40 q6 -10 12 -8 M196 -40 q-2 -10 3 -13" stroke={dark} strokeWidth={2.2} fill="none" strokeLinecap="round" />
            {[150, 158, 174, 182].map((x) => <rect key={x} x={x} y={-24} width={4} height={24} fill={dark} />)}
            {/* wheel */}
            <g className="wheel">
              <circle cx={34} cy={-15} r={15} fill="none" stroke={dark} strokeWidth={3} />
              <path d="M34 -30 V0 M19 -15 H49 M23.4 -25.6 L44.6 -4.4 M44.6 -25.6 L23.4 -4.4" stroke={dark} strokeWidth={1.6} />
            </g>
            {/* swinging lantern */}
            <g className="lantern">
              <line x1={6} y1={-30} x2={6} y2={-20} stroke={dark} strokeWidth={1.4} />
              <circle cx={6} cy={-16} r={16} fill="url(#lampc)" />
              <ellipse cx={6} cy={-16} rx={3} ry={4.5} fill="#ffd27a" />
            </g>
          </g>
        </g>
      </g>
    </svg>
  );
}
