import { useId, useMemo } from 'react';
import { seeded } from '../../layout/random';
import { MarigoldDefs, bloom } from '../../ui/Marigold';

const r1 = (v) => Math.round(v * 10) / 10;
const CX = 160;
const RIM_Y = 292;

function Rose({ x, y, r }) {
  return (
    <g>
      <circle cx={x + r * 0.1} cy={y + r * 0.16} r={r} fill="#3A0A08" opacity="0.3" />
      <circle cx={x} cy={y} r={r} fill="#9B2A22" />
      <path
        d={`M${r1(x - r * 0.7)} ${r1(y + r * 0.1)} Q${r1(x - r * 0.2)} ${r1(y - r * 0.9)} ${r1(x + r * 0.65)} ${r1(y - r * 0.15)}`}
        fill="none"
        stroke="#6E1814"
        strokeWidth={r * 0.14}
        strokeLinecap="round"
      />
      <path
        d={`M${r1(x - r * 0.5)} ${r1(y + r * 0.45)} Q${r1(x + r * 0.2)} ${r1(y + r * 0.7)} ${r1(x + r * 0.6)} ${r1(y + r * 0.2)}`}
        fill="none"
        stroke="#6E1814"
        strokeWidth={r * 0.12}
        strokeLinecap="round"
      />
      <circle cx={x + r * 0.05} cy={y - r * 0.05} r={r * 0.32} fill="#6E1814" />
      <circle cx={x - r * 0.38} cy={y - r * 0.42} r={r * 0.24} fill="#D2604E" opacity="0.55" />
    </g>
  );
}

/** A mango leaf from its stalk at 0,0 pointing up `len`, two-toned either side of its midrib. */
function Leaf({ x, y, rot, len, dark }) {
  const w = len * 0.26;
  return (
    <g transform={`translate(${r1(x)} ${r1(y)}) rotate(${Math.round(rot)})`}>
      <path d={`M0 0 Q${r1(w)} ${r1(-len * 0.42)} 0 ${r1(-len)} Q${r1(-w)} ${r1(-len * 0.42)} 0 0 Z`} fill={dark ? '#3B5520' : '#557A2C'} />
      <path d={`M0 0 Q${r1(w)} ${r1(-len * 0.42)} 0 ${r1(-len)} Z`} fill="#88A852" opacity="0.32" />
      <path d={`M0 0 L0 ${r1(-len * 0.94)}`} stroke="#B9CE86" strokeOpacity="0.5" strokeWidth="0.9" />
    </g>
  );
}

/** A spike of white tuberose (rajnigandha) buds on a gently curving stem. */
function Tuberose({ x, y, h, lean }) {
  const top = { x: x + lean, y: y - h };
  const buds = Array.from({ length: 7 }, (_, i) => {
    const t = 0.32 + (i / 6) * 0.68;
    return { x: x + lean * t * t, y: y - h * t, r: 4.2 - i * 0.35, side: i % 2 ? 1 : -1 };
  });
  return (
    <g>
      <path d={`M${x} ${y} Q${r1(x + lean * 0.2)} ${r1(y - h * 0.6)} ${r1(top.x)} ${r1(top.y)}`} fill="none" stroke="#5E7A34" strokeWidth="2" />
      {buds.map((b, i) => (
        <g key={i}>
          <ellipse cx={r1(b.x + b.side * 3)} cy={r1(b.y)} rx={r1(b.r * 0.75)} ry={r1(b.r * 1.3)} fill="#FBF6E8" stroke="#D9CBA6" strokeWidth="0.6" transform={`rotate(${b.side * 24} ${r1(b.x + b.side * 3)} ${r1(b.y)})`} />
          <circle cx={r1(b.x + b.side * 3)} cy={r1(b.y - b.r * 0.6)} r="0.9" fill="#E8D9A8" />
        </g>
      ))}
    </g>
  );
}

/**
 * Polished antique-gold urn overflowing with marigolds (and a few roses), mango leaves and white
 * tuberose spikes, with marigold strands hanging from the rim. viewBox 320 × 480.
 * `seed` arranges the flowers, so the two urns are never the same.
 */
export default function FloralUrn({ className = '', seed = 3, animate = true }) {
  const uid = useId().replace(/:/g, '');
  const id = (name) => `urn-${name}-${uid}`;

  const art = useMemo(() => {
    const rand = seeded(seed);
    // Leaves fanning out behind the flowers, a few drooping over the rim
    const leaves = Array.from({ length: 17 }, (_, i) => {
      const a = -Math.PI * 1.06 + (i / 16) * Math.PI * 1.12 + (rand() - 0.5) * 0.12;
      return {
        x: CX + Math.cos(a) * 96,
        y: RIM_Y - 14 + Math.sin(a) * 100,
        rot: (a * 180) / Math.PI + 90 + (rand() - 0.5) * 16,
        len: 50 + rand() * 26,
        dark: rand() < 0.5,
      };
    });
    const droop = [-1, 1].flatMap((side) =>
      Array.from({ length: 2 }, (_, k) => ({
        x: CX + side * (82 + k * 12),
        y: RIM_Y - 8 + k * 6,
        rot: side * (118 + k * 22 + rand() * 10),
        len: 44 + rand() * 14,
        dark: k === 1,
      })),
    );
    // Flowers packed into a dome without overlapping too much: larger in front, smaller behind
    const flowers = [];
    for (let tries = 0; tries < 1400 && flowers.length < 54; tries += 1) {
      const a = -Math.PI + rand() * Math.PI;
      const rr = Math.sqrt(rand());
      const x = CX + Math.cos(a) * rr * 118;
      const y = RIM_Y + 6 + Math.sin(a) * rr * 122;
      const front = y > RIM_Y - 50;
      const r = (front ? 15 : 12.5) + rand() * 6;
      if (flowers.every((f) => Math.hypot(f.x - x, f.y - y) > (f.r + r) * 0.7)) {
        const roll = rand();
        flowers.push({
          x,
          y,
          r,
          kind: roll < 0.1 ? 'rose' : roll < 0.45 ? 'orange' : roll < 0.75 ? 'gold' : 'saffron',
          turn: rand() * 360,
          back: y < RIM_Y - 70,
        });
      }
    }
    flowers.sort((p, q) => p.y - q.y);
    const tuberose = [
      { x: CX - 26, y: RIM_Y - 70, h: 92 + rand() * 18, lean: -18 - rand() * 10 },
      { x: CX + 4, y: RIM_Y - 80, h: 108 + rand() * 16, lean: 4 + rand() * 6 },
      { x: CX + 34, y: RIM_Y - 66, h: 84 + rand() * 16, lean: 16 + rand() * 10 },
    ];
    return { leaves, droop, flowers, tuberose };
  }, [seed]);

  return (
    <svg viewBox="0 0 320 480" className={className} aria-hidden="true">
      <defs>
        <MarigoldDefs id={id('m')} />
        {/* Antique gold, turned: dark flanks, a bright band of reflected light left of centre */}
        <linearGradient id={id('brass')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5E4410" />
          <stop offset="0.18" stopColor="#A8853D" />
          <stop offset="0.34" stopColor="#E9D290" />
          <stop offset="0.44" stopColor="#FFF4CC" />
          <stop offset="0.56" stopColor="#C9A75E" />
          <stop offset="0.82" stopColor="#86672A" />
          <stop offset="1" stopColor="#4A340C" />
        </linearGradient>
        <linearGradient id={id('shade')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2A1804" stopOpacity="0" />
          <stop offset="1" stopColor="#2A1804" stopOpacity="0.35" />
        </linearGradient>
        <linearGradient id={id('shine')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.7" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <radialGradient id={id('contact')} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#3A1A08" stopOpacity="0.5" />
          <stop offset="1" stopColor="#3A1A08" stopOpacity="0" />
        </radialGradient>
        <clipPath id={id('bowl')}>
          <path d="M72 302 C76 308 80 312 82 318 C46 342 54 398 114 414 L206 414 C266 398 274 342 238 318 C240 312 244 308 248 302 Z" />
        </clipPath>
      </defs>

      {/* Contact shadow on the floor */}
      <ellipse cx="160" cy="474" rx="104" ry="11" fill={`url(#${id('contact')})`} />

      {/* Foliage (the drooping leaves spill over the rim's sides), then the tuberose rising out of the back */}
      {art.droop.map((l, i) => (
        <Leaf key={`d${i}`} {...l} />
      ))}
      {art.leaves.map((l, i) => (
        <Leaf key={i} {...l} />
      ))}
      {art.tuberose.map((t, i) => (
        <Tuberose key={i} {...t} />
      ))}

      {/* Flowers, back to front; those at the back sit a little in shadow */}
      {art.flowers.map((f, i) => (
        <g key={i}>
          {f.kind === 'rose' ? <Rose x={f.x} y={f.y} r={f.r * 0.78} /> : bloom(id('m'), { x: f.x, y: f.y, r: f.r, kind: f.kind, turn: f.turn })}
          {f.back && <circle cx={r1(f.x)} cy={r1(f.y)} r={r1(f.r * 0.92)} fill="#4A1A05" opacity="0.16" />}
        </g>
      ))}

      {/* Shadow of the flowers on the rim */}
      <ellipse cx="160" cy="298" rx="88" ry="7" fill="#2A1804" opacity="0.35" />

      {/* The urn: lip, collar, bowl with an embossed band and lotus petals, stem, foot */}
      <ellipse cx="160" cy={RIM_Y + 2} rx="96" ry="10" fill={`url(#${id('brass')})`} />
      <path d={`M64 ${RIM_Y + 2} Q160 ${RIM_Y + 20} 256 ${RIM_Y + 2} L248 ${RIM_Y + 11} Q160 ${RIM_Y + 27} 72 ${RIM_Y + 11} Z`} fill={`url(#${id('brass')})`} />
      <path d={`M66 ${RIM_Y + 3} Q160 ${RIM_Y + 20} 254 ${RIM_Y + 3}`} fill="none" stroke="#FFF1C2" strokeOpacity="0.7" strokeWidth="1.2" />
      <path d="M72 302 C76 308 80 312 82 318 C46 342 54 398 114 414 L206 414 C266 398 274 342 238 318 C240 312 244 308 248 302 Z" fill={`url(#${id('brass')})`} />
      <g clipPath={`url(#${id('bowl')})`}>
        <rect x="50" y="300" width="220" height="120" fill={`url(#${id('shade')})`} />
        {/* Embossed band with gems */}
        <path d="M50 334 Q160 352 270 334" fill="none" stroke="#5E4410" strokeOpacity="0.55" strokeWidth="2.4" />
        <path d="M50 352 Q160 370 270 352" fill="none" stroke="#5E4410" strokeOpacity="0.55" strokeWidth="2.4" />
        <path d="M50 336 Q160 354 270 336" fill="none" stroke="#FFF1C2" strokeOpacity="0.5" strokeWidth="1" />
        {Array.from({ length: 11 }, (_, i) => {
          const x = 65 + i * 19;
          const y = 343 + 9 * (1 - ((x - 160) / 110) ** 2);
          return (
            <g key={i}>
              <circle cx={x} cy={r1(y)} r="4" fill={i % 2 ? '#1F6B4A' : '#8E3025'} stroke="#E9D290" strokeWidth="1.2" />
              <circle cx={x - 1.2} cy={r1(y - 1.3)} r="1.1" fill="#FFFFFF" opacity="0.6" />
            </g>
          );
        })}
        {/* Lotus petals round the lower bowl */}
        {Array.from({ length: 9 }, (_, i) => {
          const x = 76 + i * 21;
          return (
            <path
              key={i}
              d={`M${x - 11} 420 Q${x - 12} 386 ${x} 374 Q${x + 12} 386 ${x + 11} 420`}
              fill="none"
              stroke="#5E4410"
              strokeOpacity="0.45"
              strokeWidth="1.6"
            />
          );
        })}
      </g>
      <path d="M90 338 C84 364 96 390 124 403" fill="none" stroke={`url(#${id('shine')})`} strokeWidth="5" strokeLinecap="round" opacity="0.8" />
      {/* Stem and foot */}
      <rect x="140" y="414" width="40" height="8" rx="2" fill={`url(#${id('brass')})`} />
      <path d="M146 422 H174 L170 436 H150 Z" fill={`url(#${id('brass')})`} />
      <rect x="136" y="434" width="48" height="6" rx="2" fill={`url(#${id('brass')})`} />
      <path d="M100 470 Q108 442 160 440 Q212 442 220 470 Z" fill={`url(#${id('brass')})`} />
      <path d="M110 462 Q160 452 210 462" fill="none" stroke="#5E4410" strokeOpacity="0.5" strokeWidth="1.4" />
      <ellipse cx="160" cy="471" rx="62" ry="6" fill="#4A340C" />
      <ellipse cx="160" cy="469.5" rx="60" ry="3.5" fill="#C9A75E" opacity="0.6" />

      {/* Marigold strands hanging from the rim, each ending in a gold bead */}
      {[94, 160, 226].map((x, s) => (
        <g
          key={x}
          className={animate ? 'amb amb-sway' : undefined}
          style={animate ? { '--amp': '1.6deg', '--dur': `${5 + s * 1.3}s`, '--delay': `${-s * 1.7}s` } : undefined}
        >
          {Array.from({ length: s === 1 ? 4 : 6 }, (_, k) => bloom(id('m'), { x, y: RIM_Y + 14 + k * 12.5, r: 7 - k * 0.25, kind: ['orange', 'gold', 'saffron'][(k + s) % 3], turn: k * 67 + s * 23, key: k }))}
          <circle cx={x} cy={RIM_Y + 14 + (s === 1 ? 4 : 6) * 12.5 - 3} r="2.6" fill="#E9D290" stroke="#86672A" strokeWidth="0.8" />
        </g>
      ))}
    </svg>
  );
}
