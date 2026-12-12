import { useId } from 'react';
import { seeded } from '../../layout/random';
import { BrassBell, GoldGradient, MarigoldDefs, bloom } from '../../ui/Marigold';

const SWAG = 240;
// Offset so the centre of the screen falls in a swag dip, not on a strand.
const NODES = Array.from({ length: 8 }, (_, i) => -SWAG / 2 + i * SWAG);

/* Everything about the flowers that would otherwise look stamped (size, turn, colour, the strands'
   timing) comes from one seeded sequence, so every copy of the toran, including the doors written
   into the page at build time, is drawn the same. */
const rnd = seeded(29);
const pick = (kinds) => kinds[Math.floor(rnd() * kinds.length)];

// Two tiers of marigold swags between the strands: a deeper golden tier behind, an orange one in front
const BACK_TIER = NODES.slice(0, -1).flatMap((x0) =>
  Array.from({ length: 15 }, (_, k) => {
    const t = (k + 0.5) / 15;
    return { x: x0 + t * SWAG, y: 15 + Math.sin(t * Math.PI) * 98, r: 7 + rnd() * 1.8, kind: pick(['gold', 'gold', 'orange']), turn: rnd() * 360 };
  }),
);
const FRONT_TIER = NODES.slice(0, -1).flatMap((x0) =>
  Array.from({ length: 17 }, (_, k) => {
    const t = k / 16;
    // Fuller at the bottom of each swag, slimmer where it rises to the cord
    const swell = 0.9 + Math.sin(t * Math.PI) * 0.16;
    return { x: x0 + t * SWAG, y: 12 + Math.sin(t * Math.PI) * 72, r: (8.4 + rnd() * 1.6) * swell, kind: pick(['orange', 'orange', 'saffron', 'gold']), turn: rnd() * 360 };
  }),
);
// Hanging strands, each with its own slow swing, out of step with its neighbours. Long and short in
// turn (short either side of the centre, which leaves the middle of the screen open), each tapering
// a little towards its bell, with a gold bead at every other joint.
const STRAND_LENGTHS = [8, 6, 8, 6, 6, 8, 6, 8];
const STRANDS = NODES.map((x, i) => {
  const n = STRAND_LENGTHS[i];
  return {
    x,
    flowers: Array.from({ length: n }, (_, k) => ({ y: 20 + k * 15, r: 8.5 - k * 0.2 + rnd() * 0.6, kind: pick(['gold', 'orange', 'saffron']), turn: rnd() * 360 })),
    beads: Array.from({ length: Math.floor((n - 1) / 2) }, (_, k) => 20 + (2 * k + 1) * 15 + 7.5),
    bell: 20 + (n - 1) * 15 + 8,
    dur: 6.6 + rnd() * 3,
    delay: -rnd() * 9,
    amp: 1.1 + rnd() * 0.5,
  };
});
const LEAVES = Array.from({ length: 31 }, (_, i) => ({ x: i * 48, len: 46 + rnd() * 10, tilt: (i % 2 ? 1 : -1) * (4 + rnd() * 5) }));

/**
 * Festive toran: mango leaves along a twisted crimson-and-gold cord, two tiers of marigold swags,
 * and strands of marigolds with brass bells that sway slowly. viewBox 1440 × 180.
 *
 * Drawn as two pictures, one over the other: the still garland, and the swaying strands. A swaying
 * strand makes the browser redraw the whole picture it is in on every frame, so it is kept apart from
 * the hundreds of flowers that do not move.
 */
export default function Toran({ className = '', shadow = '', animate = true }) {
  // The toran hangs in several scenes: each copy names its drawings after itself
  const id = `toran-${useId().replace(/:/g, '')}`;
  const svg = { viewBox: '0 0 1440 180', preserveAspectRatio: 'xMidYMin slice' };

  return (
    <div className={`relative ${className}`} aria-hidden="true">
      {/* `shadow` (a drop-shadow class) falls on the still garland only: on the strands it would be
          worked out afresh for every frame of their sway */}
      <svg {...svg} className={`absolute inset-0 h-full w-full ${shadow}`}>
        <defs>
          <linearGradient id={`${id}-leaf`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#2F4A1A" />
            <stop offset="0.6" stopColor="#557A2E" />
            <stop offset="1" stopColor="#86A04C" />
          </linearGradient>
          {/* The cord: crimson twisted with gold thread */}
          <pattern id={`${id}-rope`} width="9" height="9" patternUnits="userSpaceOnUse">
            <rect width="9" height="9" fill="#8E1F2C" />
            <path d="M-2 11 L11 -2" stroke="#D4AF37" strokeWidth="2.4" />
            <path d="M-2 8 L8 -2" stroke="#5E0F1B" strokeOpacity="0.6" strokeWidth="1" />
          </pattern>
          <MarigoldDefs id={id} />
        </defs>

        {/* Mango leaves, each with its vein */}
        {LEAVES.map(({ x, len, tilt }) => (
          <g key={x} transform={`rotate(${tilt.toFixed(1)} ${x} 6)`}>
            <path d={`M${x} 6 Q${x + 13} ${6 + len / 2} ${x} ${6 + len} Q${x - 13} ${6 + len / 2} ${x} 6 Z`} fill={`url(#${id}-leaf)`} />
            <path d={`M${x} 9 L${x} ${3 + len}`} stroke="#B5CC7E" strokeOpacity="0.45" strokeWidth="1" />
          </g>
        ))}

        {/* Marigold swags: the golden tier hangs behind and lower, the orange tier in front */}
        <g>{BACK_TIER.map((f, k) => bloom(id, { ...f, key: k }))}</g>
        <g>{FRONT_TIER.map((f, k) => bloom(id, { ...f, key: k }))}</g>

        {/* Cord */}
        <rect x="0" y="0" width="1440" height="8" fill={`url(#${id}-rope)`} />
        <rect x="0" y="7.5" width="1440" height="1.5" fill="#E9CF7A" fillOpacity="0.85" />
      </svg>

      {/* Hanging strands with brass bells */}
      <svg {...svg} className="absolute inset-0 h-full w-full">
        <defs>
          <GoldGradient id={`${id}-s-brass`} />
          <MarigoldDefs id={`${id}-s`} />
        </defs>
        {STRANDS.map(({ x, flowers, beads, bell, dur, delay, amp }) => (
          <g
            key={x}
            className={animate ? 'amb amb-sway' : undefined}
            style={
              animate
                ? {
                    '--amp': `${amp.toFixed(2)}deg`,
                    '--dur': `${dur.toFixed(2)}s`,
                    // On the opening doors, carry on from the doors written into the page (OpeningGate)
                    '--delay': `calc(${delay.toFixed(2)}s - var(--gate-elapsed, 0s))`,
                  }
                : undefined
            }
          >
            <circle cx={x} cy="11" r="3" fill={`url(#${id}-s-brass)`} />
            {flowers.map((f, k) => bloom(`${id}-s`, { ...f, x, key: k }))}
            {beads.map((y) => (
              <circle key={y} cx={x} cy={y} r="2.1" fill={`url(#${id}-s-brass)`} stroke="#7A5A12" strokeOpacity="0.5" strokeWidth="0.5" />
            ))}
            <BrassBell x={x} y={bell} s={0.95} gold={`${id}-s-brass`} />
          </g>
        ))}
      </svg>
    </div>
  );
}
