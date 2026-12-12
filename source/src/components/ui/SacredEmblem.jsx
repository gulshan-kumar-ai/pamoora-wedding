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

/**
 * The hero's invocation medallion, in antique gold: a slowly turning ring of slender lotus petals,
 * a double gilded rim, and Om in traditional red on warm ivory, with a soft lamp-glow behind it.
 * As with OmMedallion, the turning ring is its own <svg> so the GPU turns it.
 */
export function RoyalOmMedallion({ className = '', animate = true }) {
  const uid = useId().replace(/:/g, '');
  const gold = `${uid}-gold`;
  const core = `${uid}-core`;
  const glow = `${uid}-glow`;
  const petals = 24;
  return (
    <span role="img" aria-label="Om" className={`relative inline-block aspect-square ${className}`}>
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
      <svg viewBox="0 0 120 120" className={`absolute inset-0 h-full w-full ${animate ? 'animate-[spin-slow_160s_linear_infinite]' : ''}`} aria-hidden="true">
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
        <circle cx="60" cy="60" r="29" fill="none" stroke="#B89552" strokeWidth="0.7" strokeDasharray="1.6 2.6" />
        {[0, 90, 180, 270].map((a) => (
          <circle key={a} cx="60" cy="22.5" r="1.6" fill="#B89552" transform={`rotate(${a} 60 60)`} />
        ))}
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
    </span>
  );
}

/** A fine antique-gold rule ending in a small diamond, pointing towards the medallion. */
function GoldRule({ flip = false }) {
  return (
    <svg viewBox="0 0 64 8" className={`h-2 w-9 sm:w-16 ${flip ? '-scale-x-100' : ''}`} aria-hidden="true" preserveAspectRatio="none">
      <line x1="6" y1="4" x2="64" y2="4" stroke="#B89552" strokeWidth="0.9" />
      <path d="M0 4 L3 1.4 L6 4 L3 6.6 Z" fill="#B89552" />
    </svg>
  );
}

/** Om medallion flanked by sathiyas, joined with fine antique-gold rules. */
export default function SacredEmblem({ om = true, swastika = true, animate = true, className = '' }) {
  if (!om && !swastika) return null;
  return (
    <div className={`flex items-center justify-center gap-2.5 sm:gap-3.5 ${className}`}>
      {swastika && (
        <>
          <Swastika className="h-[clamp(15px,2.5svh,22px)] w-auto text-royal-red" />
          <GoldRule />
        </>
      )}
      {om && <RoyalOmMedallion className="h-[clamp(44px,7.8svh,76px)] w-auto" animate={animate} />}
      {swastika && (
        <>
          <GoldRule flip />
          <Swastika className="h-[clamp(15px,2.5svh,22px)] w-auto text-royal-red" />
        </>
      )}
    </div>
  );
}
