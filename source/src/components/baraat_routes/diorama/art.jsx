/**
 * The standing pieces of the baraat diorama, drawn in a three-quarter view lit from the upper left:
 * village houses, trees and palms, the two brides' wedding pavilions, the antique-gold marker of
 * Kunri and the miniature baraat procession. None of them depicts a real building: they are the
 * stock pieces of an illustrated wedding landscape.
 *
 * Each piece is drawn around its foot point (0, 0), the spot where it stands on the board; one unit
 * is one board pixel. <Sprite> places the drawing so that its foot point sits on its anchor.
 * `haze` (0–1) fades a piece towards the warm ivory air, for pieces further back on the board.
 */

import { createContext, useContext } from 'react';

const AIR = [242, 233, 214];

/** `hex` mixed `k` of the way towards the ivory haze. */
export function tint(hex, k = 0) {
  if (!k) return hex;
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v, i) => Math.round(v + (AIR[i] - v) * k));
  return `#${((1 << 24) | (c[0] << 16) | (c[1] << 8) | c[2]).toString(16).slice(1)}`;
}

/** A fixed sequence of numbers in [0, 1) for `seed`, so every visit draws the same village. */
function seq(seed) {
  let a = seed * 2654435761 + 1013904223;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r1 = (v) => Math.round(v * 10) / 10;

/**
 * The wrappers a piece is drawn inside (each { className, ...attributes }, outermost first): the
 * diorama animates them (growing out of the land, the horses' gait). They take the drawing's own
 * box, never 0 × 0: a browser compositing in software drops an empty layer standing on a turned
 * plane, drawing and all.
 */
export const Wraps = createContext(null);

/** An inline SVG whose foot point (0, 0) sits on its anchor; `box` is [minX, minY, maxX, maxY]. */
export function Sprite({ box: [x0, y0, x1, y1], scale = 1, className = '', children }) {
  const wraps = useContext(Wraps) || [];
  const w = x1 - x0;
  const h = y1 - y0;
  const at = { left: r1(x0 * scale), top: r1(y0 * scale) };
  const svg = (
    <svg
      className={`dio-sprite ${className}`}
      viewBox={`${x0} ${y0} ${w} ${h}`}
      width={r1(w * scale)}
      height={r1(h * scale)}
      style={wraps.length ? { left: 0, top: 0 } : at}
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
  // every wrapper turns and scales about the foot point
  const origin = `${r1(-x0 * scale)}px ${r1(-y0 * scale)}px`;
  return wraps.reduceRight(
    (inner, { className: c, ...attrs }, i) => (
      <div
        className={`dio-piece ${c}`}
        {...attrs}
        style={{ ...(i === 0 ? at : { left: 0, top: 0 }), width: r1(w * scale), height: r1(h * scale), transformOrigin: origin }}
      >
        {inner}
      </div>
    ),
    svg,
  );
}

/* ------------------------------------------------------------------ houses */

const WALLS = [
  { front: '#ECD3A6', side: '#CDA673', top: '#F7ECD6' }, // sandstone
  { front: '#F4E8D0', side: '#D8C3A0', top: '#FBF4E6' }, // ivory lime-plaster
  { front: '#E6C3A2', side: '#C69C7C', top: '#F5E6D5' }, // rose sandstone
];

/** One house: front wall, a narrow shaded side, its roof, a burgundy door and a window or two. */
function House({ x, gy, w, h, d, wall, dome, haze, rand }) {
  const ox = d * 0.34;
  const oy = d * 0.56;
  const c = (v) => tint(v, haze);
  const top = gy - h;
  const doorW = Math.max(4, w * 0.24);
  const doorX = x + w * (0.3 + rand() * 0.34) - doorW / 2;
  const doorH = Math.min(h * 0.5, 10);
  const win = h > 17;
  return (
    <g>
      {/* side wall in shade, roof in full light, front wall lit from the left */}
      <path d={`M${x + w} ${gy} V${top} l${ox} ${-oy} V${gy - oy} Z`} fill={c(wall.side)} />
      <path d={`M${x} ${top} h${w} l${ox} ${-oy} h${-w} Z`} fill={c(wall.top)} />
      <rect x={x} y={top} width={w} height={h} fill={c(wall.front)} />
      {/* parapet band and its shadow line */}
      <rect x={x} y={top} width={w} height={1.6} fill={c('#FFF8EA')} opacity="0.85" />
      <rect x={x} y={top + 1.6} width={w} height={0.7} fill={c('#9C7A52')} opacity="0.35" />
      {/* arched door */}
      <path
        d={`M${r1(doorX)} ${gy} V${r1(gy - doorH + doorW / 2)} a${r1(doorW / 2)} ${r1(doorW / 2)} 0 0 1 ${r1(doorW)} 0 V${gy} Z`}
        fill={c('#571A1C')}
      />
      <path d={`M${r1(doorX - 0.8)} ${gy} V${r1(gy - doorH + doorW / 2)}`} stroke={c('#B89552')} strokeWidth="0.6" opacity="0.8" />
      {win && (
        <path
          d={`M${r1(x + w * 0.72)} ${r1(top + 9)} v-3 a1.4 1.4 0 0 1 2.8 0 v3 Z M${r1(x + w * 0.12)} ${r1(top + 9)} v-3 a1.4 1.4 0 0 1 2.8 0 v3 Z`}
          fill={c('#6E4130')}
        />
      )}
      {/* a small domed pavilion on some roofs */}
      {dome && (
        <g transform={`translate(${r1(x + w / 2 + ox / 2)} ${r1(top - oy / 2)})`}>
          <rect x="-3.2" y="-4" width="6.4" height="4" fill={c(wall.front)} />
          <path d="M-4 -4 C-4 -9 -1.4 -11 0 -12.4 C1.4 -11 4 -9 4 -4 Z" fill={c('#F2E2C2')} />
          <path d="M1 -11.6 C3 -9.6 4 -7.4 4 -4 L1.4 -4 C1.8 -6.6 1.6 -9.4 1 -11.6 Z" fill={c('#C9A476')} />
          <path d="M0 -12.4 V-15.2" stroke={c('#B89552')} strokeWidth="0.9" />
          <circle cx="0" cy="-15.6" r="0.9" fill={c('#B89552')} />
        </g>
      )}
    </g>
  );
}

/** A cluster of `count` village houses, two rows deep, drawn back to front. */
export function Hamlet({ seed = 1, count = 3, haze = 0, scale = 1 }) {
  const rand = seq(seed);
  const houses = [];
  const span = count * 17;
  for (let i = 0; i < count; i += 1) {
    const back = count > 2 && i % 2 === 1;
    const w = 17 + rand() * 10;
    houses.push({
      x: -span / 2 + (i / Math.max(1, count - 1)) * (span - w) * (count > 1 ? 1 : 0) + (back ? 4 : 0),
      gy: back ? -9 : 0,
      w,
      h: 14 + rand() * 10 + (back ? 3 : 0),
      d: 10 + rand() * 4,
      wall: WALLS[Math.floor(rand() * WALLS.length)],
      dome: rand() > 0.62,
    });
  }
  houses.sort((a, b) => a.gy - b.gy);
  let x0 = Infinity;
  let x1 = -Infinity;
  let y0 = 0;
  houses.forEach((h) => {
    x0 = Math.min(x0, h.x);
    x1 = Math.max(x1, h.x + h.w + h.d * 0.34);
    y0 = Math.min(y0, h.gy - h.h - h.d * 0.56 - (h.dome ? 17 : 0));
  });
  const draw = seq(seed + 101);
  return (
    <Sprite box={[Math.floor(x0 - 1), Math.floor(y0 - 1), Math.ceil(x1 + 1), 1]} scale={scale}>
      {houses.map((h, i) => (
        <House key={i} {...h} haze={haze} rand={draw} />
      ))}
    </Sprite>
  );
}

/* ------------------------------------------------------------------- trees */

/** Round-crowned model trees, a little irregular, each with its trunk. */
export function Trees({ seed = 1, count = 2, haze = 0, scale = 1 }) {
  const rand = seq(seed + 40);
  const trees = Array.from({ length: count }, (_, i) => {
    const r = 6.5 + rand() * 4;
    return { x: (i - (count - 1) / 2) * 13 + (rand() - 0.5) * 5, gy: (i % 2) * -4, r, trunk: 5 + rand() * 3 };
  }).sort((a, b) => a.gy - b.gy);
  const c = (v) => tint(v, haze);
  const minY = Math.min(...trees.map((t) => t.gy - t.trunk - t.r * 2));
  const minX = Math.min(...trees.map((t) => t.x - t.r));
  const maxX = Math.max(...trees.map((t) => t.x + t.r));
  return (
    <Sprite box={[Math.floor(minX - 1), Math.floor(minY - 1), Math.ceil(maxX + 1), 1]} scale={scale}>
      {trees.map((t, i) => {
        const cy = t.gy - t.trunk - t.r;
        return (
          <g key={i}>
            <path d={`M${r1(t.x)} ${t.gy} V${r1(cy + t.r * 0.4)}`} stroke={c('#6B4A2E')} strokeWidth="1.8" strokeLinecap="round" />
            <circle cx={r1(t.x)} cy={r1(cy)} r={r1(t.r)} fill={c('#7C8A52')} />
            {/* shade on the lower right, light on the upper left, a gold rim of sunlight */}
            <path
              d={`M${r1(t.x + t.r)} ${r1(cy)} A${r1(t.r)} ${r1(t.r)} 0 0 1 ${r1(t.x - t.r * 0.5)} ${r1(cy + t.r * 0.86)} C${r1(t.x + t.r * 0.3)} ${r1(cy + t.r * 0.5)} ${r1(t.x + t.r * 0.7)} ${r1(cy + t.r * 0.1)} ${r1(t.x + t.r)} ${r1(cy)} Z`}
              fill={c('#5E6B3B')}
            />
            <circle cx={r1(t.x - t.r * 0.32)} cy={r1(cy - t.r * 0.34)} r={r1(t.r * 0.5)} fill={c('#A3AE74')} opacity="0.85" />
            <path
              d={`M${r1(t.x - t.r * 0.86)} ${r1(cy - t.r * 0.2)} A${r1(t.r)} ${r1(t.r)} 0 0 1 ${r1(t.x + t.r * 0.2)} ${r1(cy - t.r * 0.98)}`}
              fill="none"
              stroke={c('#E2CA82')}
              strokeWidth="0.9"
              strokeLinecap="round"
              opacity="0.7"
            />
          </g>
        );
      })}
    </Sprite>
  );
}

/** A date palm: a gently curved ringed trunk and a crown of drooping fronds. */
export function Palm({ haze = 0, flip = false, scale = 1 }) {
  const c = (v) => tint(v, haze);
  const fronds = [-160, -128, -96, -64, -30, 0, 22];
  return (
    <Sprite box={[-16, -40, 16, 1]} scale={scale}>
      <g transform={flip ? 'scale(-1 1)' : undefined}>
        <path d="M0 0 C-1 -10 1 -20 3 -30" fill="none" stroke={c('#7A5A3A')} strokeWidth="2.4" strokeLinecap="round" />
        <path d="M-0.6 -6 h2 M-0.4 -12 h2 M0.3 -18 h2 M1.2 -24 h2" stroke={c('#B89552')} strokeWidth="0.6" opacity="0.7" />
        <g transform="translate(3 -30)">
          {fronds.map((a, i) => (
            <path
              key={a}
              d="M0 0 C4 -4 9 -3 13 2 C9 0 5 0 0 1 Z"
              fill={c(i % 2 ? '#6E7C45' : '#859458')}
              transform={`rotate(${a})`}
            />
          ))}
          <circle r="1.6" fill={c('#8E5B2E')} />
        </g>
      </g>
    </Sprite>
  );
}

/* --------------------------------------------------------------- pavilions */

/** Strings of marigold beads between two points, sagging by `sag`. */
const swag = (x0, y0, x1, y1, sag) => `M${x0} ${y0} Q${(x0 + x1) / 2} ${(y0 + y1) / 2 + sag} ${x1} ${y1}`;

/** A wedding pavilion: a sandstone platform, four gold pillars hung with marigolds and a burgundy
 *  canopy edged in gold. The same pavilion stands in both brides' towns. */
export function Pavilion({ scale = 1 }) {
  return (
    <Sprite box={[-38, -76, 44, 2]} scale={scale}>
      {/* platform */}
      <path d="M30 0 V-8 l6 -9 V-9 Z" fill="#C9A06E" />
      <path d="M-30 -8 h60 l6 -9 h-60 Z" fill="#F6EBD3" />
      <rect x="-30" y="-8" width="60" height="8" fill="#E7CB9C" />
      <path d="M-30 -8 h60" stroke="#B89552" strokeWidth="1" />
      <path d="M-30 -3.6 h60" stroke="#571A1C" strokeWidth="0.8" opacity="0.55" />
      {/* back pillars, a little paler */}
      <rect x="-21" y="-46" width="2.4" height="30" fill="#CDB27A" />
      <rect x="29.6" y="-46" width="2.4" height="30" fill="#CDB27A" />
      <path d={swag(-20, -42, 31, -42, 8)} fill="none" stroke="#E9A13A" strokeWidth="2.6" strokeDasharray="0.1 2.9" strokeLinecap="round" opacity="0.75" />
      {/* front pillars */}
      {[-27, 24].map((x) => (
        <g key={x}>
          <rect x={x} y="-44" width="3.2" height="36" fill="#B89552" />
          <rect x={x} y="-44" width="1.2" height="36" fill="#E2CA82" />
          <rect x={x - 0.8} y="-11" width="4.8" height="3" fill="#86672A" />
          <rect x={x - 0.8} y="-46" width="4.8" height="2.4" fill="#86672A" />
        </g>
      ))}
      {/* marigold swags and hanging strands */}
      <path d={swag(-25.4, -41, 25.6, -41, 9)} fill="none" stroke="#F08A1E" strokeWidth="3.2" strokeDasharray="0.1 3.1" strokeLinecap="round" />
      <path d={swag(-25.4, -41, 25.6, -41, 9)} fill="none" stroke="#FFC24D" strokeWidth="1.4" strokeDasharray="0.1 3.1" strokeLinecap="round" />
      {[-25.4, 25.6].map((x) => (
        <path key={x} d={`M${x} -40 V-26`} stroke="#F08A1E" strokeWidth="2.6" strokeDasharray="0.1 2.8" strokeLinecap="round" />
      ))}
      {/* canopy: a cloth dome with a scalloped gold hem and a kalash on top */}
      <path d="M-34 -45 C-30 -60 -12 -66 0 -70 C12 -66 30 -60 38 -45 Z" fill="#6E1F22" />
      <path d="M0 -70 C12 -66 30 -60 38 -45 L18 -45 C16 -56 8 -64 0 -70 Z" fill="#571A1C" />
      <path d="M-26 -52 C-18 -60 -8 -64 0 -66" fill="none" stroke="#B83A3A" strokeWidth="1.2" opacity="0.7" />
      <path
        d="M-34 -45 q3.5 4 7 0 q3.5 4 7 0 q3.5 4 7 0 q3.5 4 7 0 q3.5 4 7 0 q3.5 4 7 0 q3.5 4 7 0 q3.5 4 7 0 q3.5 4 7 0 q3.5 4 7 0 q2 2.6 2.5 0"
        fill="#B89552"
        stroke="#86672A"
        strokeWidth="0.5"
      />
      <path d="M-34 -45 C-30 -60 -12 -66 0 -70 C12 -66 30 -60 38 -45" fill="none" stroke="#C9A24B" strokeWidth="1.1" />
      <path d="M0 -70 V-73" stroke="#B89552" strokeWidth="1.2" />
      <path d="M-2.4 -73 C-2.4 -76 2.4 -76 2.4 -73 Z" fill="#C9A24B" />
      <circle cx="0" cy="-76" r="1.4" fill="#E2CA82" />
    </Sprite>
  );
}

/* ------------------------------------------------------------------ marker */

/** The marker of Kunri, where both journeys begin: a slender antique-gold pillar with a lotus
 *  capital on a stepped sandstone base. */
export function KunriMarker({ scale = 1 }) {
  return (
    <Sprite box={[-18, -96, 22, 2]} scale={scale}>
      {/* stepped base, three courses */}
      {[
        [-16, 0, 32, 6],
        [-12, -6, 24, 5],
        [-8.5, -11, 17, 4],
      ].map(([x, y, w, h]) => (
        <g key={y}>
          <path d={`M${x + w} ${y} v${-h} l${4} ${-5} v${h} Z`} fill="#C9A06E" />
          <path d={`M${x} ${y - h} h${w} l4 -5 h${-w} Z`} fill="#F7ECD6" />
          <rect x={x} y={y - h} width={w} height={h} fill="#E7CB9C" />
          <path d={`M${x} ${y - h} h${w}`} stroke="#B89552" strokeWidth="0.9" />
        </g>
      ))}
      {/* shaft: lit on the left, shaded on the right, with burgundy bands */}
      <rect x="-3.6" y="-74" width="7.2" height="59" fill="#B89552" />
      <rect x="-3.6" y="-74" width="2.6" height="59" fill="#E2CA82" />
      <rect x="1.6" y="-74" width="2" height="59" fill="#86672A" />
      {[-24, -52].map((y) => (
        <rect key={y} x="-4.2" y={y} width="8.4" height="2.2" fill="#571A1C" />
      ))}
      {/* lotus capital, dome and finial */}
      <path d="M-8 -74 C-8 -80 -4 -82 0 -82 C4 -82 8 -80 8 -74 Z" fill="#C9A24B" />
      <path d="M-8 -74 C-6 -77 -4 -78 -2.6 -77.6 C-3.6 -76.4 -4 -75.2 -4 -74 Z M8 -74 C6 -77 4 -78 2.6 -77.6 C3.6 -76.4 4 -75.2 4 -74 Z M-1.6 -74 C-1.6 -77 -0.8 -78.4 0 -79 C0.8 -78.4 1.6 -77 1.6 -74 Z" fill="#E2CA82" />
      <path d="M-5 -82 C-5 -88 -2 -90 0 -91 C2 -90 5 -88 5 -82 Z" fill="#B89552" />
      <path d="M1.6 -90.4 C3.6 -89 5 -86 5 -82 H2 C2 -85 2 -88 1.6 -90.4 Z" fill="#86672A" />
      <path d="M0 -91 V-93.4" stroke="#86672A" strokeWidth="1" />
      <path d="M0 -96 L1.6 -93.4 L0 -91.6 L-1.6 -93.4 Z" fill="#8E3025" />
    </Sprite>
  );
}

/* -------------------------------------------------------------- procession */

/** A walking figure facing right with its feet at (x, 0): robe, sash, head and turban. */
function Figure({ x, robe, sash, turban, step = 0, children }) {
  return (
    <g>
      <path
        d={`M${x - 1.6} -9 L${x - 2.6 - step} 0 M${x + 1.6} -9 L${x + 2.4 + step} 0`}
        stroke="#4E3324"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path d={`M${x - 3.6} -25 C${x - 4.2} -18 ${x - 5.6} -12 ${x - 6} -8 L${x + 6} -8 C${x + 5.4} -12 ${x + 4.2} -18 ${x + 3.8} -25 Z`} fill={robe} />
      <path d={`M${x + 1.2} -25 C${x + 3} -18 ${x + 4.4} -12 ${x + 6} -8 L${x + 2.6} -8 C${x + 2.2} -14 ${x + 1.8} -20 ${x + 1.2} -25 Z`} fill="#000" opacity="0.12" />
      <rect x={x - 4.4} y="-18" width="8.8" height="2" fill={sash} />
      <circle cx={x + 0.7} cy="-28.4" r="3.1" fill="#B07A55" />
      <path d={`M${x - 3} -29 C${x - 3.6} -34 ${x + 4.4} -35 ${x + 4.1} -29.6 C${x + 2} -30.8 ${x - 0.6} -30.8 ${x - 3} -29 Z`} fill={turban} />
      {children}
    </g>
  );
}

/** A baraat on the move, facing right: two musicians (dhol and shehnai) lead the decorated mare
 *  with the groom beneath a ceremonial umbrella, and family follow on foot. */
export function Procession({ flip = false, scale = 1 }) {
  return (
    <Sprite box={[-64, -76, 62, 2]} scale={scale}>
      <g transform={flip ? 'scale(-1 1)' : undefined}>
        {/* family following */}
        <Figure x={-54} robe="#F1E4C8" sash="#B89552" turban="#E08A2E" step={1} />
        <Figure x={-41} robe="#8E3025" sash="#E2CA82" turban="#F4E8D0" />
        {/* umbrella bearer on the far side of the mare */}
        <Figure x={-9} robe="#E9D8B4" sash="#8E3025" turban="#C9A24B" step={0.6}>
          <path d="M-6 -22 L-5.4 -62" stroke="#86672A" strokeWidth="1.2" />
        </Figure>
        {/* the mare: far legs in shade, then the body, caparison and adornments */}
        <g transform="translate(-30 -43)">
          <path d="M40 29 L41.5 36.5 L43.5 43 M15 30 L14.5 36 L13 43" stroke="#CFC2AA" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <path
            d="M14 17 C18 13 34 12 40 14 C43 10 46 6 49 3 L51 1.5 L52 3.5 C55 5 58 8 59.5 11 C60 12.5 58.5 13.5 57 13 C54 12 51 11 49 12 C47 15 46 19 45 22 C45 25 44 27 43 28 L37.6 29.4 L37 36 L38.5 43 L36.4 43 L35 36 L34.6 29.6 C29 30.2 22 30.2 18.4 29.4 L10.6 36 L9.6 43 L7.6 43 L8.4 36 L10.4 28 C9 25 9.5 20 14 17 Z"
            fill="#F7F1E4"
            stroke="#B8A888"
            strokeWidth="0.6"
          />
          <path d="M12 18 C6 19 4 25 5 33 C7 28 9 23 13 21 Z" fill="#E6DAC2" />
          <path d="M41 14 C44 10 46.5 7 48.6 3.6 C46 6 43 8.6 40 12 Z" fill="#E6DAC2" />
          {/* caparison: burgundy cloth, gold border and fringe */}
          <path d="M20 14.6 C26 13.4 33 13.2 38 14.4 L37.4 26.4 C31 27.8 25 27.8 20.6 26.6 Z" fill="#6E1F22" />
          <path d="M20 14.6 C26 13.4 33 13.2 38 14.4 L37.4 26.4 C31 27.8 25 27.8 20.6 26.6 Z" fill="none" stroke="#C9A24B" strokeWidth="1" />
          <path d="M21 26.8 C26 28.2 32 28.2 37 26.8" fill="none" stroke="#E2CA82" strokeWidth="1.6" strokeDasharray="0.1 2.2" strokeLinecap="round" />
          {/* marigold collar, gold bridle and plume */}
          <path d="M42.4 13.6 C44 17 45.4 20 45.2 23" fill="none" stroke="#F08A1E" strokeWidth="2.4" strokeDasharray="0.1 2.4" strokeLinecap="round" />
          <path d="M49.4 5 L56.8 12.4 M51.6 9.6 L49 12" stroke="#B89552" strokeWidth="0.8" />
          <path d="M50 2 C49 -2 50.6 -5 52.6 -6 C51.8 -3 52 -0.6 51.4 2 Z" fill="#C9A24B" />
          <circle cx="52.6" cy="-6.4" r="1.2" fill="#8E3025" />
          <circle cx="53.4" cy="7.4" r="0.7" fill="#3B2416" />
        </g>
        {/* the groom in the saddle: ivory sherwani, burgundy shawl, gold safa with its sehra */}
        <g>
          <path d="M-1.6 -31 C0 -26 2.4 -23 3.2 -18 L5 -18" stroke="#F4E8D0" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M-5 -45 C-6 -40 -6 -34 -4.6 -29 L3.6 -29 C4.4 -34 4 -40 2.6 -45 Z" fill="#F7EEDC" />
          <path d="M-5 -45 C-4.4 -40 -2 -34 2.6 -31 L3.6 -33 C1 -36 -1 -41 -1 -45 Z" fill="#8E3025" />
          <path d="M-4.6 -29 H3.6" stroke="#B89552" strokeWidth="1" />
          <circle cx="-0.6" cy="-48.4" r="3.1" fill="#B07A55" />
          <path d="M-4.4 -49.4 C-5 -55.4 4 -56.6 3.4 -49.6 C1 -51 -1.8 -51 -4.4 -49.4 Z" fill="#C9A24B" />
          <path d="M-3.4 -49.6 L-3.6 -45 M-1.8 -50 L-1.8 -44.6 M0 -50.2 L0.2 -44.8 M1.8 -50 L2 -45.2" stroke="#E2CA82" strokeWidth="0.55" />
          <path d="M2.4 -54.6 C4 -58 6 -59 7.4 -59 C6.4 -57.4 5 -55.6 3.4 -53.4 Z" fill="#8E3025" />
        </g>
        {/* the umbrella held over the groom */}
        <path d="M-19 -60 C-16 -68 -9 -71 -5 -71.4 C-1 -71 6 -68 9 -60 Z" fill="#6E1F22" />
        <path d="M-5 -71.4 C-1 -71 6 -68 9 -60 L1 -60 C0 -65 -2 -69 -5 -71.4 Z" fill="#571A1C" />
        <path d="M-19 -60 q1.4 2.4 2.8 0 q1.4 2.4 2.8 0 q1.4 2.4 2.8 0 q1.4 2.4 2.8 0 q1.4 2.4 2.8 0 q1.4 2.4 2.8 0 q1.4 2.4 2.8 0 q1.4 2.4 2.8 0 q1.4 2.4 2.8 0 q1.4 2.4 2.8 0" fill="#C9A24B" />
        <circle cx="-5" cy="-72.6" r="1.3" fill="#C9A24B" />
        {/* the musicians leading the way */}
        <Figure x={36} robe="#F4E8D0" sash="#8E3025" turban="#E08A2E" step={0.8}>
          <path d="M40.4 -27.6 L47 -21" stroke="#86672A" strokeWidth="1.1" strokeLinecap="round" />
          <circle cx="47.4" cy="-20.6" r="1.6" fill="#C9A24B" />
        </Figure>
        <Figure x={52} robe="#8E3025" sash="#C9A24B" turban="#F4E8D0" step={1}>
          <path d="M49 -25 L57 -13" stroke="#C9A24B" strokeWidth="0.7" />
          <rect x="50" y="-20.4" width="10" height="6.6" rx="2.6" fill="#B07A3E" />
          <path d="M51.2 -20.4 V-13.8 M58.8 -20.4 V-13.8" stroke="#E2CA82" strokeWidth="1.1" />
          <path d="M48 -22 L46 -16 M60 -22 L63 -24" stroke="#4E3324" strokeWidth="0.8" strokeLinecap="round" />
        </Figure>
      </g>
    </Sprite>
  );
}
