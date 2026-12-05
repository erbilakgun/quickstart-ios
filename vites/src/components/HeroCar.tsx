import type { ReactNode } from 'react';

// Uygulamaya özel çizilmiş, belirli bir markaya ait olmayan süper araba (SVG).
// Renk parametreyle değişir; tekerlekler dönerken araba hafifçe sallanır.

export function HeroCar({ color = '#c0c7d1', accent = '#facc15', spin = true }: { color?: string; accent?: string; spin?: boolean }) {
  const id = color.replace('#', '');
  const wheel = (cx: number) => (
    <g transform={`translate(${cx} 196)`}>
      <circle r="54" fill="#0b0d12" />
      <circle r="47" fill="#151922" stroke="#2a303c" strokeWidth="3" />
      <g className={spin ? 'rim spin' : 'rim'}>
        <circle r="38" fill={`url(#rim-${id})`} />
        {[0, 72, 144, 216, 288].map((a) => (
          <path key={a} transform={`rotate(${a})`} d="M-5 -8 L-9 -36 L9 -36 L5 -8 Z" fill="#1c212b" />
        ))}
        <circle r="11" fill="#2b313d" stroke="#8b93a3" strokeWidth="2" />
        <circle r="3" fill="#cfd5df" />
      </g>
      <path d="M-30 -18 A35 35 0 0 1 -6 -34 L-4 -26 A26 26 0 0 0 -22 -13 Z" fill={accent} />
    </g>
  );
  return (
    <svg className="hero-car" viewBox="0 0 820 270" role="img" aria-label="Yarış arabası">
      <defs>
        <linearGradient id={`body-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".9" />
          <stop offset=".18" stopColor={color} />
          <stop offset=".62" stopColor={color} />
          <stop offset="1" stopColor="#000" stopOpacity=".55" />
        </linearGradient>
        <linearGradient id={`tint-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0" />
          <stop offset="1" stopColor={color} stopOpacity=".55" />
        </linearGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5b6b80" />
          <stop offset=".45" stopColor="#111722" />
          <stop offset="1" stopColor="#0a0e15" />
        </linearGradient>
        <radialGradient id={`rim-${id}`}>
          <stop offset="0" stopColor="#59606d" />
          <stop offset=".8" stopColor="#3a404b" />
          <stop offset="1" stopColor="#9aa2b1" />
        </radialGradient>
        <radialGradient id="shadow">
          <stop offset="0" stopColor="#000" stopOpacity=".6" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="beam" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stopColor="#fff7c2" stopOpacity=".55" />
          <stop offset="1" stopColor="#fff7c2" stopOpacity="0" />
        </linearGradient>
      </defs>

      <ellipse cx="415" cy="248" rx="390" ry="20" fill="url(#shadow)" />
      {/* far beam */}
      <path d="M58 168 L-60 140 L-60 215 Z" fill="url(#beam)" className="beam" />

      <g className="car-body">
        {/* lower dark sill / diffuser */}
        <path d="M70 214 L770 214 L760 196 L80 196 Z" fill="#14171d" />
        {/* main body */}
        <path
          d="M38 204 L42 180 Q52 160 118 150 L296 128 Q362 92 446 86 Q548 84 618 110 L736 126 Q768 132 776 160 L780 204 L682 204 A64 64 0 0 0 554 204 L264 204 A64 64 0 0 0 136 204 Z"
          fill={`url(#body-${id})`}
          stroke="#00000033"
          strokeWidth="1.5"
        />
        <path d="M60 196 L780 196 L778 176 Q520 186 46 186 Z" fill={`url(#tint-${id})`} opacity=".6" />
        {/* shoulder highlight */}
        <path d="M120 152 L300 131 Q364 98 446 92 Q540 90 610 114" fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="3" strokeLinecap="round" />
        {/* greenhouse */}
        <path d="M316 132 Q372 100 446 95 Q526 94 584 118 L566 130 L334 140 Z" fill="url(#glass)" />
        <path d="M352 120 Q400 104 450 101 L440 112 Q392 116 362 126 Z" fill="#fff" opacity=".28" />
        {/* side mirror */}
        <path d="M330 136 L346 126 L362 130 L356 140 Z" fill="#1b2029" />
        {/* side air intake */}
        <path d="M478 150 Q520 140 566 140 L548 182 L492 186 Q486 166 478 150 Z" fill="#0d1016" />
        <path d="M494 158 L552 150 M497 168 L548 162 M500 178 L545 174" stroke="#2c323d" strokeWidth="3" />
        {/* door line */}
        <path d="M300 140 Q312 170 300 196 M470 140 Q466 170 478 196" fill="none" stroke="#00000040" strokeWidth="2" />
        {/* front intake */}
        <path d="M44 190 L120 186 L116 200 L46 202 Z" fill="#0d1016" />
        {/* headlight */}
        <path d="M54 170 L128 156 L124 164 L58 176 Z" fill="#fffbe6" />
        <path d="M58 172 L120 160" stroke={accent} strokeWidth="2" />
        {/* tail light */}
        <path d="M742 132 L774 146 L772 156 L744 144 Z" fill="#ff2d2d" />
        {/* spoiler */}
        <path d="M684 118 L760 116 L764 124 L690 128 Z" fill="#1b2029" />
        {/* racing number roundel */}
        <circle cx="400" cy="168" r="17" fill="#fff" opacity=".92" />
        <text x="400" y="175" textAnchor="middle" fontSize="20" fontWeight="900" fontFamily="'Racing Sans One', sans-serif" fill="#111">1</text>
      </g>
      {wheel(200)}
      {wheel(618)}
    </svg>
  );
}

export const CAR_COLORS = [
  { name: 'Gümüş', value: '#b8c0cc' },
  { name: 'Yarış Kırmızısı', value: '#e11d2e' },
  { name: 'Turuncu', value: '#f97316' },
  { name: 'Sarı', value: '#facc15' },
  { name: 'Yeşil', value: '#16a34a' },
  { name: 'Mavi', value: '#2563eb' },
  { name: 'Mor', value: '#7c3aed' },
  { name: 'Siyah', value: '#1f2329' },
];

// Yol sahnesi: gökyüzü, kayalık tepe, asfalt ve kayan şeritler
export function RoadScene({ color, photo, children }: { color: string; photo?: string; children?: ReactNode }) {
  return (
    <section className={'scene' + (photo ? ' has-photo' : '')} style={photo ? { backgroundImage: `url(${photo})` } : undefined}>
      {!photo && (
        <>
          <svg className="scene-hills" viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice" aria-hidden>
            <path d="M0 260 Q180 120 360 190 T760 150 T1140 120 T1440 170 V420 H0 Z" fill="#c98b5d" opacity=".55" />
            <path d="M0 300 Q220 170 470 240 Q700 300 900 200 Q1150 90 1440 220 V420 H0 Z" fill="#a8693f" />
            <path d="M0 340 Q260 260 520 300 Q820 350 1100 270 Q1300 220 1440 260 V420 H0 Z" fill="#7d4a2b" />
            <path d="M120 250 l40 -8 l30 10 M980 190 l50 -10 l40 12 M640 270 l34 -6" stroke="#f3f4f6" strokeWidth="6" strokeLinecap="round" opacity=".75" />
          </svg>
          <div className="asphalt">
            <div className="road-lines" />
            <div className="road-edge" />
          </div>
          <div className="speed-lines" aria-hidden>
            {Array.from({ length: 7 }, (_, i) => <i key={i} style={{ top: `${30 + i * 7}%`, animationDelay: `${i * 0.23}s` }} />)}
          </div>
          <div className="car-wrap">
            <HeroCar color={color} />
          </div>
        </>
      )}
      <div className="scene-content">{children}</div>
    </section>
  );
}
