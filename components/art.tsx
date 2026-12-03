/** Logo SetaraKerja: dua gestur daun oranye-lime. */
export function LogoMark({ size = 30 }: { size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 32 32">
      <path d="M6 5c6 0 9 4 9 9v13c-6 0-9-4-9-9z" fill="#F2A03D" />
      <path d="M26 7c-6 1-9 5-9 10v10c6-1 9-5 9-10z" fill="#E58B67" />
      <path d="M13 15c3 0 5 2 5 5v7c-3 0-5-2-5-5z" fill="#C7ED78" />
    </svg>
  );
}

export function HeroArt() {
  return (
    <svg viewBox="0 0 420 300" className="mx-auto w-full max-w-[26rem] md:ml-auto" aria-hidden="true">
      {/* lingkaran latar: napas pelan */}
      <circle className="fx fx-breathe" style={{ animationDelay: "0s" }} cx="120" cy="250" r="60" fill="#BFE6D6" opacity=".55" />
      <circle className="fx fx-breathe" style={{ animationDelay: "-2s" }} cx="340" cy="90" r="80" fill="#F9D9C8" opacity=".45" />
      <circle className="fx fx-breathe" style={{ animationDelay: "-4s" }} cx="390" cy="220" r="40" fill="#C7ED78" opacity=".3" />

      {/* dokumen: melayang naik-turun */}
      <g className="fx fx-float">
        <g transform="rotate(8 250 150)">
          <rect x="170" y="48" width="150" height="196" rx="16" fill="#fff" stroke="#E9E6DE" strokeWidth="2" />
          <rect x="222" y="34" width="52" height="26" rx="9" fill="#B9B3E6" />
          <rect x="236" y="26" width="24" height="14" rx="6" fill="#8C84CC" />
          {[92, 112, 132, 152, 172, 192].map((y, i) => (
            <rect key={y} className="fx fx-line" style={{ animationDelay: `${i * 0.25}s` }} x="192" y={y} width={i % 2 ? 86 : 104} height="8" rx="4" fill="#DDE3E6" />
          ))}
        </g>
      </g>

      {/* ikon melayang, masing-masing dengan ritme berbeda */}
      <g className="fx fx-bob" style={{ animationDelay: "-1s" }}>
        <circle cx="140" cy="108" r="22" fill="#9ED8C1" />
        <path className="fx fx-check" d="m130 108 7 7 13-14" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <g className="fx fx-bob" style={{ animationDelay: "-2.5s" }}>
        <circle cx="236" cy="82" r="20" fill="#F08A5D" />
        <circle cx="236" cy="75" r="3.5" fill="#fff" />
        <path d="M229 84h14M236 80v10l-5 7M236 90l5 7" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      </g>
      <g className="fx fx-bob" style={{ animationDelay: "-4s" }}>
        <circle cx="170" cy="168" r="19" fill="#F5B65A" />
        <circle cx="170" cy="161" r="3" fill="#fff" />
        <path d="M163 170h14M170 166v9l-4 6M170 175l4 6" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      </g>

      {/* kaca pembesar: menyisir dokumen */}
      <g className="fx fx-scan">
        <circle cx="312" cy="196" r="44" fill="#BFE6D6" fillOpacity=".5" stroke="#4FB59A" strokeWidth="9" />
        <path d="m343 228 38 40" stroke="#2F8A78" strokeWidth="14" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export function BannerArt() {
  return (
    <svg aria-hidden="true" viewBox="0 0 190 84" className="hidden w-44 shrink-0 sm:block">
      <ellipse cx="62" cy="62" rx="52" ry="12" fill="#172C3A" opacity=".08" />
      <circle cx="62" cy="40" r="30" fill="none" stroke="#E58B67" strokeWidth="22" strokeDasharray="70 190" />
      <circle cx="62" cy="40" r="30" fill="none" stroke="#7FC8A9" strokeWidth="22" strokeDasharray="60 190" strokeDashoffset="-70" />
      <circle cx="62" cy="40" r="30" fill="none" stroke="#F5C26B" strokeWidth="22" strokeDasharray="58 190" strokeDashoffset="-130" />
      <circle cx="62" cy="40" r="15" fill="#fff" />
      <rect className="fx fx-grow" style={{ animationDelay: "1.1s" }} x="116" y="44" width="16" height="30" rx="3" fill="#7FC8A9" />
      <rect className="fx fx-grow" style={{ animationDelay: "1.25s" }} x="138" y="30" width="16" height="44" rx="3" fill="#B7DCCB" />
      <rect className="fx fx-grow" style={{ animationDelay: "1.4s" }} x="160" y="10" width="16" height="64" rx="3" fill="#F5A63B" />
    </svg>
  );
}

/** Ilustrasi menanjak di kanan atas judul dashboard (dekoratif). */
export function HeaderArt() {
  return (
    <svg aria-hidden="true" viewBox="0 0 360 130" preserveAspectRatio="xMaxYMid meet" className="pointer-events-none absolute -top-4 right-0 hidden h-32 w-[22rem] sm:block lg:w-[26rem]">
      <defs>
        <linearGradient id="hill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8FD3BC" stopOpacity=".55" />
          <stop offset="1" stopColor="#8FD3BC" stopOpacity=".05" />
        </linearGradient>
      </defs>
      <path d="M0 130V92c30-18 50-8 80-22s48-6 78-18 58 4 86-14 62-8 116-32v124z" fill="url(#hill)" />
      <path d="M90 130V96c24-14 44-4 70-16s52-2 80-22 56-10 120-40v112z" fill="#8FD3BC" opacity=".25" />
      <rect className="fx fx-grow" style={{ animationDelay: ".3s" }} x="230" y="62" width="26" height="68" rx="4" fill="#8FD3BC" opacity=".6" />
      <rect className="fx fx-grow" style={{ animationDelay: ".5s" }} x="290" y="38" width="30" height="92" rx="4" fill="#8FD3BC" opacity=".7" />
      <polyline className="fx-draw" pathLength={1} points="80,84 130,70 170,78 220,52 262,58 300,30 340,12" fill="none" stroke="#F5A63B" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      {[[130, 70], [220, 52], [300, 30], [340, 12]].map(([x, y]) => (
        <circle key={x} className="fx fx-dot" style={{ animationDelay: `${0.9 + x / 400}s` }} cx={x} cy={y} r="4.5" fill="#fff" stroke="#F5A63B" strokeWidth="2.5" />
      ))}
    </svg>
  );
}
