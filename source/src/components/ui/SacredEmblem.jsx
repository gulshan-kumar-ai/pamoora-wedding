import { useId } from 'react';

/** Hindu sathiya (swastika): upright, right-facing, with four dots. */
export function Swastika({ className = '' }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <path
        d="M50 50 V12 H86 M50 50 H88 V86 M50 50 V88 H14 M50 50 H12 V14"
        fill="none"
        stroke="currentColor"
        strokeWidth="9"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      {[
        [31, 31],
        [69, 31],
        [69, 69],
        [31, 69],
      ].map(([cx, cy]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="6" fill="currentColor" />
      ))}
    </svg>
  );
}

/**
 * Om within a slowly turning gold lotus medallion.
 *
 * The petal ring is its own <svg>, so the turn is a transform on a whole element, which the
 * GPU runs. Pass a drop shadow as `shadow`, not in `className`: a filter around the turning
 * ring would redraw the medallion on every frame, one on each layer costs nothing.
 */
export function OmMedallion({ className = '', shadow = '' }) {
  const uid = useId().replace(/:/g, '');
  const gold = `${uid}-gold`;
  const rim = `${uid}-rim`;
  const core = `${uid}-core`;
  const petals = 16;
  const goldGradient = (id) => (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#F6E6A6" />
      <stop offset="0.5" stopColor="#D4AF37" />
      <stop offset="1" stopColor="#9C7A1E" />
    </linearGradient>
  );
  return (
    <span role="img" aria-label="Om" className={`relative inline-block aspect-square ${className}`}>
      <svg viewBox="0 0 120 120" className={`absolute inset-0 h-full w-full animate-spin-slow ${shadow}`} aria-hidden="true">
        <defs>{goldGradient(gold)}</defs>
        {Array.from({ length: petals }, (_, i) => (
          <path
            key={i}
            d="M60 4 Q67 14 60 24 Q53 14 60 4 Z"
            fill={`url(#${gold})`}
            opacity={i % 2 ? 0.65 : 1}
            transform={`rotate(${(360 / petals) * i} 60 60)`}
          />
        ))}
      </svg>
      <svg viewBox="0 0 120 120" className={`absolute inset-0 h-full w-full ${shadow}`} aria-hidden="true">
        <defs>
          <radialGradient id={core} cx="0.5" cy="0.45" r="0.55">
            <stop offset="0" stopColor="#FFFBF1" />
            <stop offset="1" stopColor="#F8E3C0" />
          </radialGradient>
          {goldGradient(rim)}
        </defs>
        <circle cx="60" cy="60" r="35" fill={`url(#${core})`} stroke={`url(#${rim})`} strokeWidth="2.5" />
        <circle cx="60" cy="60" r="30" fill="none" stroke="#D4AF37" strokeWidth="0.8" strokeDasharray="2 3" />
        <text
          x="60"
          y="61"
          textAnchor="middle"
          dominantBaseline="central"
          fontFamily="'Noto Serif Devanagari', 'Nirmala UI', serif"
          fontSize="38"
          fontWeight="600"
          fill="#A93226"
        >
          ॐ
        </text>
      </svg>
    </span>
  );
}

/* Gold sparkles round the medallion: where (in % of its box from the centre), how big, and when */
const SPARKLES = [
  { a: -58, r: 76, size: 20, dur: 4.6, delay: 0.4 },
  { a: 12, r: 82, size: 15, dur: 5.4, delay: 2.1 },
  { a: 62, r: 72, size: 17, dur: 4.9, delay: 3.6 },
  { a: 128, r: 80, size: 14, dur: 5.8, delay: 1.2 },
  { a: 176, r: 74, size: 19, dur: 5.1, delay: 4.4 },
  { a: 232, r: 84, size: 15, dur: 6.2, delay: 2.8 },
].map(({ a, r, size, ...rest }) => {
  const rad = (a * Math.PI) / 180;
  return { left: 50 + r * Math.cos(rad) - size / 2, top: 50 + r * Math.sin(rad) - size / 2, size, ...rest };
});

/**
 * The hero's invocation medallion, in antique gold: Om in traditional red on warm ivory within a
 * double gilded rim, a ring of slender lotus petals and, behind, slender rays and a lamp-glow.
 * With `animate` it comes alive, gently: the rays and the petal ring turn slowly one way and the
 * dotted inner ring the other, rings of light swell outward from it in turn, a gleam crosses its
 * face now and then, and a few gold sparkles twinkle round it. Every moving part is its own
 * element, moved only by transform or opacity, so the GPU plays it without repainting.
 */
export function RoyalOmMedallion({ className = '', animate = true }) {
  const uid = useId().replace(/:/g, '');
  const gold = `${uid}-gold`;
  const core = `${uid}-core`;
  const glow = `${uid}-glow`;
  const ray = `${uid}-ray`;
  const petals = 24;
  const rays = 32;
  return (
    <span role="img" aria-label="Om" className={`relative inline-block aspect-square ${className}`}>
      {/* Lamp-glow, breathing */}
      <svg viewBox="0 0 120 120" className="absolute inset-[-28%] h-[156%] w-[156%]" aria-hidden="true">
        <defs>
          <radialGradient id={glow} cx="0.5" cy="0.5" r="0.5">
            <stop offset="0.3" stopColor="#FFE7B0" stopOpacity="0.85" />
            <stop offset="0.62" stopColor="#F5C877" stopOpacity="0.3" />
            <stop offset="1" stopColor="#F5C877" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="60" cy="60" r="60" fill={`url(#${glow})`} className={animate ? 'amb amb-breathe' : undefined} style={animate ? { '--dur': '6s' } : undefined} />
      </svg>

      {/* Slender gold rays, long and short in turn, turning slowly */}
      <svg viewBox="0 0 200 200" className={`absolute inset-[-42%] h-[184%] w-[184%] ${animate ? 'animate-[spin-slow_140s_linear_infinite]' : ''}`} aria-hidden="true">
        <defs>
          <radialGradient id={ray} gradientUnits="userSpaceOnUse" cx="100" cy="100" r="98">
            <stop offset="0.5" stopColor="#C9A75E" stopOpacity="0.75" />
            <stop offset="1" stopColor="#C9A75E" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path
          d={Array.from({ length: rays }, (_, i) => {
            const a = (i / rays) * Math.PI * 2;
            const r0 = 50;
            const r1 = i % 2 ? 78 : 96;
            const w = i % 2 ? 0.03 : 0.04;
            const pt = (r, t) => `${(100 + r * Math.sin(t)).toFixed(1)} ${(100 - r * Math.cos(t)).toFixed(1)}`;
            return `M${pt(r0, a - w)}L${pt(r1, a)}L${pt(r0, a + w)}Z`;
          }).join('')}
          fill={`url(#${ray})`}
          opacity="0.6"
        />
      </svg>

      {/* Rings of light swelling outward from the medallion, one after the other */}
      {animate &&
        [0, 1].map((i) => (
          <span
            key={i}
            aria-hidden="true"
            className="amb amb-aura pointer-events-none absolute inset-[4%] rounded-full border border-royal-gold/70 shadow-[0_0_10px_rgba(233,210,144,0.55)]"
            style={{ '--dur': '5.2s', '--delay': `${i * 2.6}s` }}
          />
        ))}

      {/* Ring of lotus petals */}
      <svg viewBox="0 0 120 120" className={`absolute inset-0 h-full w-full ${animate ? 'animate-[spin-slow_72s_linear_infinite]' : ''}`} aria-hidden="true">
        <defs>
          <linearGradient id={gold} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F1DE9C" />
            <stop offset="0.5" stopColor="#B89552" />
            <stop offset="1" stopColor="#7A5C24" />
          </linearGradient>
        </defs>
        {Array.from({ length: petals }, (_, i) => (
          <path
            key={i}
            d={i % 2 ? 'M60 9 Q64 16 60 23 Q56 16 60 9 Z' : 'M60 3 Q66.5 13 60 23 Q53.5 13 60 3 Z'}
            fill={`url(#${gold})`}
            opacity={i % 2 ? 0.7 : 1}
            transform={`rotate(${(360 / petals) * i} 60 60)`}
          />
        ))}
      </svg>

      {/* The medallion's face: gilded rims and ivory ground */}
      <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <radialGradient id={core} cx="0.5" cy="0.42" r="0.6">
            <stop offset="0" stopColor="#FFFCF3" />
            <stop offset="0.7" stopColor="#F8EBD0" />
            <stop offset="1" stopColor="#EED9B2" />
          </radialGradient>
          <linearGradient id={`${gold}-rim`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F1DE9C" />
            <stop offset="0.5" stopColor="#B89552" />
            <stop offset="1" stopColor="#6E5020" />
          </linearGradient>
        </defs>
        <circle cx="60" cy="60" r="37.5" fill="none" stroke={`url(#${gold}-rim)`} strokeWidth="1.2" />
        <circle cx="60" cy="60" r="34" fill={`url(#${core})`} stroke={`url(#${gold}-rim)`} strokeWidth="2.6" />
      </svg>

      {/* Dotted inner ring with its four gold points, turning the other way */}
      <svg viewBox="0 0 120 120" className={`absolute inset-0 h-full w-full ${animate ? 'animate-[spin-slow_48s_linear_infinite_reverse]' : ''}`} aria-hidden="true">
        <circle cx="60" cy="60" r="29" fill="none" stroke="#B89552" strokeWidth="0.7" strokeDasharray="1.6 2.6" />
        {[0, 90, 180, 270].map((a) => (
          <circle key={a} cx="60" cy="22.5" r="1.6" fill="#B89552" transform={`rotate(${a} 60 60)`} />
        ))}
      </svg>

      {/* Om */}
      <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <text
          x="60"
          y="61"
          textAnchor="middle"
          dominantBaseline="central"
          fontFamily="'Noto Serif Devanagari', 'Nirmala UI', serif"
          fontSize="36"
          fontWeight="600"
          fill="#8E3025"
        >
          ॐ
        </text>
      </svg>

      {/* Now and then a gleam of light crosses the medallion's face */}
      {animate && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-[17.5%] overflow-hidden rounded-full">
          <span
            className="amb amb-gleam absolute inset-y-[-10%] left-0 w-[60%] bg-[linear-gradient(105deg,transparent_18%,rgba(255,238,190,0.55)_38%,rgba(255,253,242,0.95)_50%,rgba(255,238,190,0.55)_62%,transparent_82%)]"
            style={{ '--dur': '7s', '--delay': '2.4s' }}
          />
        </span>
      )}

      {/* Gold sparkles twinkling round it */}
      {animate &&
        SPARKLES.map(({ left, top, size, dur, delay }, i) => (
          <svg
            key={i}
            viewBox="-10 -10 20 20"
            aria-hidden="true"
            className="amb amb-twinkle pointer-events-none absolute"
            style={{ left: `${left}%`, top: `${top}%`, width: `${size}%`, height: `${size}%`, '--dur': `${dur}s`, '--delay': `${delay}s` }}
          >
            <path d="M0 -10 Q1.2 -1.2 10 0 Q1.2 1.2 0 10 Q-1.2 1.2 -10 0 Q-1.2 -1.2 0 -10 Z" fill="#F3E0A0" />
            <circle r="1.6" fill="#FFFBEA" />
          </svg>
        ))}
    </span>
  );
}

/**
 * A fine antique-gold rule ending in a small diamond, pointing towards the medallion. With
 * `animate` it draws itself outward from the medallion as the title appears.
 */
function GoldRule({ flip = false, animate }) {
  return (
    <span className={`inline-flex ${flip ? '-scale-x-100' : ''}`} aria-hidden="true">
      <svg viewBox="0 0 64 8" className={`h-2 w-9 sm:w-16 ${animate ? 'royal-draw' : ''}`} preserveAspectRatio="none">
        <line x1="6" y1="4" x2="64" y2="4" stroke="#B89552" strokeWidth="0.9" />
        <path d="M0 4 L3 1.4 L6 4 L3 6.6 Z" fill="#B89552" />
      </svg>
    </span>
  );
}

/** Om medallion flanked by sathiyas, joined with fine antique-gold rules. */
export default function SacredEmblem({ om = true, swastika = true, animate = true, className = '' }) {
  if (!om && !swastika) return null;
  // Each sathiya pops in, then turns slowly clockwise for as long as the scene is on screen
  // (the pop on the wrapper, the turn on the drawing: the two transforms would otherwise clash)
  const sathiya = (
    <span className={`inline-flex ${animate ? 'royal-pop' : ''}`}>
      <Swastika className={`h-[clamp(15px,2.5svh,22px)] w-auto text-royal-red ${animate ? 'amb amb-spin' : ''}`} />
    </span>
  );
  return (
    <div className={`flex items-center justify-center gap-2.5 sm:gap-3.5 ${className}`}>
      {swastika && (
        <>
          {sathiya}
          <GoldRule animate={animate} />
        </>
      )}
      {om && <RoyalOmMedallion className="h-[clamp(44px,7.8svh,76px)] w-auto" animate={animate} />}
      {swastika && (
        <>
          <GoldRule flip animate={animate} />
          {sathiya}
        </>
      )}
    </div>
  );
}
