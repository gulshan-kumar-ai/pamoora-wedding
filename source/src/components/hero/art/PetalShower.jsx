import { useMemo } from 'react';
import { seeded } from '../../layout/random';

/* Petal colours with the lighter tone of their sunlit face */
const COLORS = [
  ['#B8322A', '#E0685A'],
  ['#E8791C', '#FFB45A'],
  ['#F2A71E', '#FFD678'],
  ['#9E2A22', '#CF5A4A'],
];

/**
 * A few rose and marigold petals drifting slowly down across the scene.
 * A CSS animation on each petal (see .amb-petal), so the fall runs on the GPU.
 */
export default function PetalShower({ count = 10 }) {
  const petals = useMemo(() => {
    const rand = seeded(7);
    return Array.from({ length: count }, () => ({
      left: 4 + rand() * 92,
      size: 9 + rand() * 8,
      duration: 18 + rand() * 12,
      delay: rand() * 20,
      sway: 30 + rand() * 60,
      spin: (rand() > 0.5 ? 1 : -1) * (120 + rand() * 260),
      color: COLORS[Math.floor(rand() * COLORS.length)],
    }));
  }, [count]);

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {petals.map((p, i) => (
        <svg
          key={i}
          viewBox="0 0 20 28"
          className="amb amb-petal absolute -top-10"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size * 1.4,
            '--dur': `${p.duration}s`,
            '--delay': `${p.delay}s`,
            '--sway': `${p.sway}px`,
            '--spin': `${p.spin}deg`,
          }}
        >
          <path d="M10 1 C17 6 19 16 10 27 C1 16 3 6 10 1 Z" fill={p.color[0]} />
          <path d="M10 3 C14.5 7 15.5 14 10 22 C7 15 7 8 10 3 Z" fill={p.color[1]} opacity="0.55" />
          <path d="M10 4 C11 12 11 18 10 24" stroke="#000" strokeOpacity="0.12" fill="none" />
        </svg>
      ))}
    </div>
  );
}
