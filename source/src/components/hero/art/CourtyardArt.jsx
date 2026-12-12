import { useMemo } from 'react';
import ArtBoard from '../../layout/ArtBoard';
import { seeded } from '../../layout/random';
import { DiyaDefs, DiyaGlyph, useDiyaIds } from './Diya';

/* Perspective: every receding line heads to this vanishing point. */
const VP = { x: 720, y: 640 };
const HORIZON = 700;

/** x on the line from the VP through (x0, HORIZON), evaluated at height y. */
const along = (x0, y) => VP.x + ((x0 - VP.x) * (y - VP.y)) / (HORIZON - VP.y);
/** Perspective scale factor at height y (1 at the bottom of the artboard). */
const depth = (y) => (y - VP.y) / (900 - VP.y);
/** Height on the board of a point `z` steps away on the floor (z = 1 is the bottom edge). */
const atDistance = (z) => VP.y + (900 - VP.y) / z;

const CARPET_L = 682;
const CARPET_R = 758;
const r1 = (v) => Math.round(v * 10) / 10;

const carpetPoly = (inset = 0) => {
  const l = CARPET_L + inset;
  const r = CARPET_R - inset;
  return `${r1(along(l, HORIZON))},${HORIZON} ${r1(along(r, HORIZON))},${HORIZON} ${r1(along(r, 900))},900 ${r1(along(l, 900))},900`;
};

/* Brass diyas stand at equal steps along the carpet, so their rows close up towards the palace. */
const DIYA_ROWS = [3.9, 2.8, 2.05, 1.5, 1.12].map(atDistance);
/* Floor slabs, also at equal steps */
const SLAB_ROWS = Array.from({ length: 12 }, (_, i) => atDistance(1 + i * 0.42)).filter((y) => y > HORIZON + 1);
/* Motifs woven along the carpet's borders and down its centre */
const BORDER_MARKS = Array.from({ length: 22 }, (_, i) => atDistance(1.04 + i * 0.2)).filter((y) => y > HORIZON + 3);
const LOTUS_ROWS = [4.2, 2.9, 2.05, 1.5, 1.14].map(atDistance);

/* Alternate slabs a shade deeper, and the joints between them, each as one path */
const SLAB_PATH = SLAB_ROWS.slice(0, -1)
  .flatMap((y0, j) => {
    const y1 = SLAB_ROWS[j + 1];
    return Array.from({ length: 24 }, (_, i) => {
      if ((i + j) % 2) return '';
      const xa = 720 + (i - 12) * 56;
      const xb = xa + 56;
      return `M${r1(along(xa, y0))} ${r1(y0)}L${r1(along(xb, y0))} ${r1(y0)}L${r1(along(xb, y1))} ${r1(y1)}L${r1(along(xa, y1))} ${r1(y1)}Z`;
    });
  })
  .join('');
const JOINT_PATH = [
  ...Array.from({ length: 25 }, (_, i) => `M${VP.x} ${VP.y}L${r1(along(720 + (i - 12) * 56, 900))} 900`),
  ...SLAB_ROWS.map((y) => `M0 ${r1(y)}H1440`),
].join('');
const BORDER_PATH = BORDER_MARKS.flatMap((y) => {
  const s = depth(y);
  return [CARPET_L + 7.5, CARPET_R - 7.5].map(
    (x0) => `M${r1(along(x0, y))} ${r1(y - 3 * s)}l${r1(2.4 * s + 0.4)} ${r1(3 * s)}l${r1(-2.4 * s - 0.4)} ${r1(3 * s)}l${r1(-2.4 * s - 0.4)} ${r1(-3 * s)}Z`,
  );
}).join('');

/* The lit niches in the plinth (TempleArt) and where their light falls on the polished floor */
const NICHE_GLOWS = [
  ...Array.from({ length: 11 }, (_, i) => ({ x: 312 + i * 28, i })),
  ...Array.from({ length: 11 }, (_, i) => ({ x: 848 + i * 28, i })),
].filter(({ i }) => (i * 7) % 10 < 7);

/**
 * Placeholder: the palace courtyard. Polished sandstone floor laid in perspective (it catches the
 * palace, its lamps and the diyas), a burgundy ceremonial carpet with antique-gold borders and lotus
 * medallions running to the doorway, scattered marigold and rose petals, and rows of brass diyas,
 * each with its pool of light and its reflection.
 */
export default function CourtyardArt({ animate = true }) {
  const diya = useDiyaIds();
  const petals = useMemo(() => {
    const rand = seeded(11);
    const colours = ['#E8791C', '#F2A71E', '#F6C02E', '#C0392B', '#A3261F', '#E8791C'];
    return Array.from({ length: 64 }, () => {
      const y = HORIZON + 8 + rand() ** 1.25 * 190;
      // Most lie on the carpet, a few drift onto the floor beside it
      const spread = (rand() * 2 - 1) * (rand() < 0.85 ? 0.92 : 1.5);
      const x = along(720 + spread * ((CARPET_R - CARPET_L) / 2), y);
      const s = depth(y);
      return {
        x: r1(x),
        y: r1(y),
        rx: r1(1.6 + s * 4.6),
        ry: r1(0.9 + s * 2.3),
        rot: Math.round(rand() * 180),
        fill: colours[Math.floor(rand() * colours.length)],
      };
    });
  }, []);

  return (
    <ArtBoard>
      <defs>
        <DiyaDefs ids={diya} />
        <linearGradient id="cy-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#EBCB9E" />
          <stop offset="0.45" stopColor="#DDAE7C" />
          <stop offset="1" stopColor="#C68D5C" />
        </linearGradient>
        {/* The plinth's dark band, mirrored in the polish just below the horizon */}
        <linearGradient id="cy-mirror" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7A3A22" stopOpacity="0.26" />
          <stop offset="1" stopColor="#7A3A22" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="cy-streak" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFD98E" stopOpacity="0.75" />
          <stop offset="1" stopColor="#FFD98E" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="cy-pool" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFE1A0" stopOpacity="0.55" />
          <stop offset="1" stopColor="#FFE1A0" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="cy-sheen" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFF1D6" stopOpacity="0.4" />
          <stop offset="1" stopColor="#FFF1D6" stopOpacity="0" />
        </radialGradient>
        {/* The carpet: warmed by the doorway's light far off, deep burgundy close to */}
        <linearGradient id="cy-carpet" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#A2503A" />
          <stop offset="0.2" stopColor="#7A2A27" />
          <stop offset="0.55" stopColor="#5E1D1E" />
          <stop offset="1" stopColor="#48131A" />
        </linearGradient>
        <linearGradient id="cy-nap" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2A0A0E" stopOpacity="0.35" />
          <stop offset="0.3" stopColor="#2A0A0E" stopOpacity="0" />
          <stop offset="0.5" stopColor="#FFC9A0" stopOpacity="0.07" />
          <stop offset="0.7" stopColor="#2A0A0E" stopOpacity="0" />
          <stop offset="1" stopColor="#2A0A0E" stopOpacity="0.35" />
        </linearGradient>
        <linearGradient id="cy-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F0DA98" />
          <stop offset="1" stopColor="#B89552" />
        </linearGradient>
        <radialGradient id="cy-vignette" cx="0.5" cy="0.2" r="0.9">
          <stop offset="0.55" stopColor="#5A2414" stopOpacity="0" />
          <stop offset="1" stopColor="#5A2414" stopOpacity="0.3" />
        </radialGradient>
        <clipPath id="cy-carpet-clip">
          <polygon points={carpetPoly()} />
        </clipPath>
        <clipPath id="cy-floor-clip">
          <rect x="0" y={HORIZON} width="1440" height={900 - HORIZON} />
        </clipPath>
      </defs>

      {/* ── Polished sandstone floor ── */}
      <rect x="0" y={HORIZON} width="1440" height={900 - HORIZON} fill="url(#cy-floor)" />
      <g clipPath="url(#cy-floor-clip)">
        {/* Alternate slabs a shade deeper, so the floor reads as laid stone */}
        <path d={SLAB_PATH} fill="#9E6236" fillOpacity="0.075" />
        <path d={JOINT_PATH} fill="none" stroke="#A06A40" strokeOpacity="0.26" strokeWidth="1" />
        {/* Reflections in the polish: the palace's plinth, its lit niches, the doorway's light */}
        <rect x="0" y={HORIZON} width="1440" height="40" fill="url(#cy-mirror)" />
        {NICHE_GLOWS.map(({ x }) => (
          <rect key={x} x={x - 3} y={HORIZON + 1} width="6" height="22" fill="url(#cy-streak)" opacity="0.6" />
        ))}
        <ellipse cx="420" cy="790" rx="300" ry="70" fill="url(#cy-sheen)" />
        <ellipse cx="1020" cy="790" rx="300" ry="70" fill="url(#cy-sheen)" />
      </g>

      {/* ── The ceremonial carpet ── */}
      <polygon points={carpetPoly()} fill="url(#cy-carpet)" />
      <g clipPath="url(#cy-carpet-clip)">
        <rect x="0" y={HORIZON} width="1440" height={900 - HORIZON} fill="url(#cy-nap)" />
        {/* The doorway's light lying along the near end of the carpet */}
        <ellipse cx="720" cy={HORIZON} rx="60" ry="30" fill="#FFD48A" opacity="0.3" />
        {/* Lotus medallions down the centre */}
        {LOTUS_ROWS.map((y) => {
          const s = depth(y);
          return (
            <g key={y} transform={`translate(720 ${r1(y)}) scale(${r1(s * 1.7 * 100) / 100} ${r1(s * 0.62 * 100) / 100})`} fill="url(#cy-gold)" opacity="0.8">
              <path d="M0 -11 Q5.5 -2 0 7 Q-5.5 -2 0 -11 Z" />
              <path d="M0 7 Q-12 2 -14 -7 Q-5 -4 0 7 Z" />
              <path d="M0 7 Q12 2 14 -7 Q5 -4 0 7 Z" />
              <path d="M-18 9 H18" stroke="#B89552" strokeWidth="1.2" fill="none" />
            </g>
          );
        })}
      </g>
      {/* Antique-gold borders: two fine lines with a woven band of little diamonds between them */}
      <polygon points={carpetPoly(4)} fill="none" stroke="url(#cy-gold)" strokeWidth="1.8" />
      <polygon points={carpetPoly(11)} fill="none" stroke="#B89552" strokeWidth="0.9" strokeOpacity="0.85" />
      <path d={BORDER_PATH} fill="#D9BD78" opacity="0.9" />
      <polygon points={carpetPoly()} fill="none" stroke="#2E0A0E" strokeOpacity="0.45" strokeWidth="1.2" />

      {/* Scattered marigold and rose petals, each with a sunlit edge */}
      {petals.map((p, i) => (
        <g key={i} transform={`rotate(${p.rot} ${p.x} ${p.y})`}>
          <ellipse cx={p.x} cy={p.y} rx={p.rx} ry={p.ry} fill={p.fill} opacity="0.92" />
          <ellipse cx={r1(p.x - p.rx * 0.25)} cy={r1(p.y - p.ry * 0.3)} rx={r1(p.rx * 0.55)} ry={r1(p.ry * 0.4)} fill="#FFE3A6" opacity="0.35" />
        </g>
      ))}

      {/* Brass diyas lining the carpet, each with its pool of light and its reflection */}
      {DIYA_ROWS.map((y, i) => {
        const s = depth(y) * 0.95;
        return [
          { x: along(CARPET_L - 26, y) - 10 * s, seed: i * 2 },
          { x: along(CARPET_R + 26, y) + 10 * s, seed: i * 2 + 1 },
        ].map(({ x, seed }) => (
          <g key={seed}>
            <ellipse cx={r1(x + 6 * s)} cy={r1(y + 4 * s)} rx={r1(70 * s)} ry={r1(16 * s)} fill="url(#cy-pool)" />
            <ellipse cx={r1(x + 2 * s)} cy={r1(y + 9 * s)} rx={r1(16 * s)} ry={r1(3.4 * s)} fill="#5A3010" opacity="0.28" />
            <rect x={r1(x + 26 * s)} y={r1(y + 8 * s)} width={r1(6 * s)} height={r1(30 * s)} fill="url(#cy-streak)" opacity="0.7" />
            <DiyaGlyph ids={diya} x={r1(x)} y={r1(y)} scale={r1(s * 100) / 100} animate={animate} seed={seed} />
          </g>
        ));
      })}

      {/* Soft shadow where the floor meets the plinth, and a warm vignette at the near corners */}
      <rect x="0" y={HORIZON} width="1440" height="5" fill="#6E3420" opacity="0.18" />
      <rect x="0" y={HORIZON} width="1440" height={900 - HORIZON} fill="url(#cy-vignette)" />
    </ArtBoard>
  );
}
