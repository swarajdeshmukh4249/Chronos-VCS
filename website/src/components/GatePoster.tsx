/* Static stand-in for the 3D hero, used when WebGL is unavailable or fails. */
export default function GatePoster() {
  const ticks = Array.from({ length: 12 }, (_, i) => (i / 12) * Math.PI * 2);
  return (
    <svg className="poster" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="pg-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#93ab9f" /><stop offset=".55" stopColor="#e6ebdf" /><stop offset=".56" stopColor="#c9d4cb" /><stop offset="1" stopColor="#b7c5bb" />
        </linearGradient>
        <radialGradient id="pg-sun" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#fffbea" /><stop offset="1" stopColor="#fffbea" stopOpacity="0" /></radialGradient>
        <linearGradient id="pg-gem" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#d6e6ff" /><stop offset=".5" stopColor="#f3d9ff" /><stop offset="1" stopColor="#c9fff0" /></linearGradient>
      </defs>
      <rect width="1200" height="800" fill="url(#pg-sky)" />
      <circle cx="600" cy="420" r="160" fill="url(#pg-sun)" />
      <rect x="120" y="60" width="150" height="390" fill="#f1efe7" />
      <rect x="900" y="150" width="190" height="300" fill="#f1efe7" /><rect x="950" y="210" width="80" height="240" fill="#d7e0d5" />
      <circle cx="600" cy="330" r="170" fill="none" stroke="#f1efe7" strokeWidth="46" />
      <circle cx="600" cy="330" r="140" fill="none" stroke="#1d241f" strokeWidth="2" />
      {ticks.map((a, i) => (
        <line key={i} x1={(600 + Math.cos(a) * 140).toFixed(1)} y1={(330 + Math.sin(a) * 140).toFixed(1)} x2={(600 + Math.cos(a) * 126).toFixed(1)} y2={(330 + Math.sin(a) * 126).toFixed(1)} stroke="#1d241f" strokeWidth="3" />
      ))}
      <path d="M600 262 648 300 632 362 568 362 552 300Z" fill="url(#pg-gem)" stroke="#fff" strokeWidth="2" />
      <path d="M600 262 600 362M552 300 648 300" stroke="#fff" strokeOpacity=".7" />
      <g opacity=".35" transform="translate(0 900) scale(1 -1)"><circle cx="600" cy="330" r="170" fill="none" stroke="#f1efe7" strokeWidth="46" /></g>
    </svg>
  );
}
