import { useId } from 'react';
import { motion } from 'framer-motion';
import ArtBoard from '../../layout/ArtBoard';

/*
 * Palette of the palace at golden hour: warm sandstone, ivory marble, antique-gold trim,
 * and burgundy in the deepest reveals. The sun is low behind the main tower, so every edge
 * carries a thin rim of light; the doorway, the jharokhas and the niches are lamp-lit.
 */
const C = {
  rim: '#FBE2A6',
  shadow: '#5A2618',
  stoneDeep: '#8F5236',
  gold: '#B89552',
  goldLight: '#E8D08C',
  goldDeep: '#7E6128',
  burgundy: '#571A1C',
  red: '#8E3025',
};

const r1 = (v) => Math.round(v * 10) / 10;

/* Repeated small shapes are drawn as one path each, which keeps the picture light to paint */
const rectsPath = (rects) => rects.map(([x, y, w, h]) => `M${r1(x)} ${r1(y)}h${r1(w)}v${r1(h)}h${r1(-w)}Z`).join('');
const ellipsesPath = (items) =>
  items.map(([cx, cy, rx, ry]) => `M${r1(cx - rx)} ${r1(cy)}a${r1(rx)} ${r1(ry)} 0 1 0 ${r1(2 * rx)} 0a${r1(rx)} ${r1(ry)} 0 1 0 ${r1(-2 * rx)} 0Z`).join('');

/**
 * A cusped (multifoil) arch, the shape of a Rajput palace doorway: straight jambs from `bottom`
 * up to `spring`, then `lobes` small arcs round a slightly pointed crown. Path data.
 */
function cuspedArch(l, r, spring, bottom, lobes = 7, peak = 1.15) {
  const cx = (l + r) / 2;
  const rx = (r - l) / 2;
  const ry = rx * peak;
  const pts = Array.from({ length: lobes + 1 }, (_, i) => {
    const a = Math.PI - (i / lobes) * Math.PI;
    return [cx + rx * Math.cos(a), spring - ry * Math.sin(a) ** 0.9];
  });
  let d = `M${r1(l)} ${r1(bottom)} L${r1(l)} ${r1(spring)}`;
  for (let i = 1; i <= lobes; i += 1) {
    const [x0, y0] = pts[i - 1];
    const [x, y] = pts[i];
    const lr = r1(Math.hypot(x - x0, y - y0) * 0.6);
    d += ` A${lr} ${lr} 0 0 1 ${r1(x)} ${r1(y)}`;
  }
  return `${d} L${r1(r)} ${r1(bottom)} Z`;
}

/** Saffron double-pennant dhwaja that ripples in the breeze. */
function Flag({ x, y, size = 1, animate, delay = 0 }) {
  const poleH = 46 * size;
  const fw = 38 * size;
  const fh = 30 * size;
  const top = y - poleH;
  return (
    <g>
      <line x1={x} y1={y} x2={x} y2={top} stroke="#5E3418" strokeWidth={2 * size} strokeLinecap="round" />
      <motion.path
        d={`M${x} ${top} L${x + fw} ${top + fh * 0.24} L${x + fw * 0.34} ${top + fh * 0.5} L${x + fw * 0.92} ${top + fh * 0.78} L${x} ${top + fh} Z`}
        fill="url(#pal-flag)"
        style={{ originX: 0, originY: 0.5 }}
        animate={animate ? { skewY: [0, -7, 3, -4, 0], scaleX: [1, 0.9, 1, 0.94, 1] } : undefined}
        transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut', delay }}
      />
      <circle cx={x} cy={top - 2 * size} r={2.6 * size} fill="url(#pal-gold)" />
    </g>
  );
}

/** Kalash finial: neck, ribbed amalaka disc, golden pot and point. Returns the top y. */
function Finial({ cx, y, hw }) {
  const aw = hw * 0.52;
  const ah = Math.max(7, hw * 0.13);
  const neckH = ah * 0.7;
  const amalakaY = y - neckH - ah / 2;
  const potY = amalakaY - ah / 2 - ah * 0.9;
  const ribs = 11;
  return (
    <g>
      <rect x={cx - aw * 0.55} y={y - neckH} width={aw * 1.1} height={neckH} fill={C.stoneDeep} />
      <ellipse cx={cx} cy={amalakaY} rx={aw} ry={ah / 2} fill="url(#pal-vol)" stroke={C.rim} strokeWidth="0.8" strokeOpacity="0.7" />
      <path
        d={Array.from({ length: ribs }, (_, i) => {
          const rx = r1(cx - aw + ((i + 1) * (2 * aw)) / (ribs + 1));
          return `M${rx} ${r1(amalakaY - ah / 2 + 1)}V${r1(amalakaY + ah / 2 - 1)}`;
        }).join('')}
        stroke={C.shadow}
        strokeOpacity="0.35"
        strokeWidth="0.8"
      />
      <ellipse cx={cx} cy={amalakaY - ah / 2} rx={aw * 0.5} ry={ah * 0.16} fill={C.gold} />
      <ellipse cx={cx} cy={potY} rx={ah * 0.75} ry={ah * 0.85} fill="url(#pal-gold)" />
      <ellipse cx={cx - ah * 0.25} cy={potY - ah * 0.3} rx={ah * 0.18} ry={ah * 0.3} fill="#FFF4CF" opacity="0.7" />
      <path d={`M${cx - ah * 0.25} ${potY - ah * 0.7} L${cx} ${potY - ah * 2} L${cx + ah * 0.25} ${potY - ah * 0.7} Z`} fill="url(#pal-gold)" />
    </g>
  );
}

const finialTop = (y, hw) => {
  const ah = Math.max(7, hw * 0.13);
  return y - ah * 0.7 - ah / 2 - ah / 2 - ah * 0.9 - ah * 2;
};

/** Half-widths of a tower's curved outline at a given height fraction, sampled from its Bézier. */
function outline(hw) {
  const samples = Array.from({ length: 41 }, (_, i) => {
    const u = i / 40;
    const a = (1 - u) ** 3;
    const b = 3 * (1 - u) ** 2 * u;
    const c = 3 * (1 - u) * u ** 2;
    const d = u ** 3;
    return { t: b * 0.55 + c * 0.95 + d, w: a + b + c * 0.55 + d * 0.36 };
  });
  return (t) => {
    const i = samples.findIndex((s) => s.t >= t);
    if (i <= 0) return hw * samples[Math.max(i, 0)].w;
    const p = samples[i - 1];
    const q = samples[i];
    return hw * (p.w + ((q.w - p.w) * (t - p.t)) / (q.t - p.t));
  };
}

/**
 * Curvilinear tower: carved sandstone with projecting rathas, horizontal courses with corner
 * amalakas, a lattice of small horseshoe arches up its face, warm haze on its upper reaches
 * (it stands far back, against the low sun) and a rim of light round its edge.
 */
function Shikhara({ cx, baseY, hw, h, flag, animate, flagDelay, greatArch = false }) {
  const clipId = `pal-sh-${useId().replace(/:/g, '')}`;
  const topY = baseY - h;
  const k = hw / 124;
  const half = outline(hw);
  const d = `M${cx - hw} ${baseY}
    C${cx - hw} ${baseY - h * 0.55} ${cx - hw * 0.55} ${baseY - h * 0.95} ${cx - hw * 0.36} ${topY}
    L${cx + hw * 0.36} ${topY}
    C${cx + hw * 0.55} ${baseY - h * 0.95} ${cx + hw} ${baseY - h * 0.55} ${cx + hw} ${baseY} Z`;
  const bands = Math.max(5, Math.round(h / 22));
  const courses = Array.from({ length: bands }, (_, i) => {
    const t = (i + 1) / (bands + 1);
    return { t, y: baseY - t * h, w: half(t) };
  });
  return (
    <g>
      <clipPath id={clipId}>
        <path d={d} />
      </clipPath>
      <path d={d} fill="url(#pal-vol)" />
      <g clipPath={`url(#${clipId})`}>
        <rect x={cx - hw} y={topY} width={hw * 2} height={h} fill="url(#pal-ashlar)" />
        {/* Projecting rathas: the central one catches the light, a shadow falls beside each */}
        <rect x={cx - hw * 0.24} y={topY} width={hw * 0.48} height={h} fill="#FFEBC6" opacity="0.12" />
        <rect x={cx - hw * 0.24 - 4 * k} y={topY} width={4 * k} height={h} fill={C.shadow} opacity="0.2" />
        <rect x={cx + hw * 0.24} y={topY} width={4.5 * k} height={h} fill={C.shadow} opacity="0.28" />
        <rect x={cx - hw * 0.64} y={topY} width={3 * k + 1} height={h} fill={C.shadow} opacity="0.16" />
        <rect x={cx + hw * 0.6} y={topY} width={3 * k + 1} height={h} fill={C.shadow} opacity="0.22" />
        {/* Courses: a lit ledge with its shadow under it, a little amalaka at each corner */}
        <path d={rectsPath(courses.map(({ y }) => [cx - hw, y, hw * 2, 3 * k + 1]))} fill={C.shadow} opacity="0.32" />
        <path d={rectsPath(courses.map(({ y }) => [cx - hw, y - 1.4, hw * 2, 1.4]))} fill={C.rim} opacity="0.55" />
        <path
          d={ellipsesPath(
            courses
              .filter((_, i) => i % 2 === 0)
              .flatMap(({ y, w }) => [-1, 1].map((s) => [cx + s * w * 0.84, y - 1.4 * k, 3.6 * k + 0.8, 1.6 * k + 0.6])),
          )}
          fill="#E8BF8C"
          fillOpacity="0.6"
          stroke={C.stoneDeep}
          strokeOpacity="0.22"
          strokeWidth="0.5"
        />
        {/* Horseshoe-arch (gavaksha) lattice up the central ratha */}
        <path
          d={courses
            .slice(0, -1)
            .filter(({ t }, i) => i % 2 === 0 && !(greatArch && t < 0.3))
            .map(({ y, t }) => {
              const a = hw * 0.11 * (1 - t * 0.45);
              const base = y - 3;
              return `M${r1(cx - a)} ${r1(base)}V${r1(base - a * 0.5)}A${r1(a)} ${r1(a)} 0 1 1 ${r1(cx + a)} ${r1(base - a * 0.5)}V${r1(base)}`;
            })
            .join('')}
          fill={C.shadow}
          fillOpacity="0.18"
          stroke={C.goldDeep}
          strokeOpacity="0.45"
          strokeWidth={0.9 * k + 0.3}
        />
        {/* The great arch (sukanasa) on the main tower's face */}
        {greatArch && (
          <g>
            <path
              d={`M${cx - 46 * k} ${baseY} V${baseY - 62 * k} A${46 * k} ${46 * k} 0 1 1 ${cx + 46 * k} ${baseY - 62 * k} V${baseY} Z`}
              fill={C.shadow}
              opacity="0.16"
            />
            <path
              d={`M${cx - 40 * k} ${baseY} V${baseY - 62 * k} A${40 * k} ${40 * k} 0 1 1 ${cx + 40 * k} ${baseY - 62 * k} V${baseY}`}
              fill="none"
              stroke={C.goldDeep}
              strokeOpacity="0.55"
              strokeWidth={1.6 * k}
            />
          </g>
        )}
        {/* Shadow gathering at the foot, haze on the upper tower, and the rim of sunlight */}
        <rect x={cx - hw} y={baseY - 46 * k} width={hw * 2} height={46 * k} fill="url(#pal-ao)" />
        <rect x={cx - hw} y={topY} width={hw * 2} height={h} fill="url(#pal-haze)" />
        <path d={d} fill="none" stroke={C.rim} strokeWidth={3.4 * k + 0.8} opacity="0.65" />
      </g>
      <Finial cx={cx} y={topY} hw={hw} />
      {flag && <Flag x={cx} y={finialTop(topY, hw) + 2} size={flag} animate={animate} delay={flagDelay} />}
    </g>
  );
}

/** Stepped pyramidal roof over the hall, each tier edged in antique gold. */
function TieredRoof({ cx, baseY, width, tiers = 5, tierH = 17 }) {
  return (
    <g>
      {Array.from({ length: tiers }, (_, i) => {
        const w = width - i * (width / (tiers + 1.4));
        const y = baseY - (i + 1) * tierH;
        return (
          <g key={i}>
            <path
              d={`M${cx - w / 2} ${y + tierH} L${cx - w / 2 + 10} ${y} L${cx + w / 2 - 10} ${y} L${cx + w / 2} ${y + tierH} Z`}
              fill="url(#pal-vol)"
            />
            <rect x={cx - w / 2} y={y + tierH - 4} width={w} height="4" fill={C.shadow} opacity="0.42" />
            <rect x={cx - w / 2 + 10} y={y} width={w - 20} height="1.6" fill={C.goldLight} opacity="0.75" />
          </g>
        );
      })}
    </g>
  );
}

/** Ivory-marble chhatri: pillars under a deep eave, an onion dome on a lotus base, a gold finial. */
function Chhatri({ cx, baseY, w = 56 }) {
  const pillarH = w * 0.64;
  const eaveY = baseY - pillarH;
  const domeY = eaveY - w * 0.16;
  const dw = w * 0.42;
  const dh = w * 0.66;
  const dome = `M${cx - dw} ${domeY} C${cx - dw * 1.12} ${domeY - dh * 0.55} ${cx - dw * 0.32} ${domeY - dh * 0.74} ${cx} ${domeY - dh}
    C${cx + dw * 0.32} ${domeY - dh * 0.74} ${cx + dw * 1.12} ${domeY - dh * 0.55} ${cx + dw} ${domeY} Z`;
  return (
    <g>
      <rect x={cx - w * 0.44} y={eaveY} width={w * 0.88} height={pillarH} fill="#6E3420" opacity="0.6" />
      <rect x={cx - w * 0.44} y={eaveY + pillarH * 0.4} width={w * 0.88} height={pillarH * 0.6} fill="#F7C77E" opacity="0.18" />
      {[-0.4, 0, 0.4].map((s) => (
        <g key={s}>
          <rect x={cx + s * w - w * 0.05} y={eaveY} width={w * 0.1} height={pillarH} fill="url(#pal-ivory)" />
          <rect x={cx + s * w - w * 0.07} y={eaveY + 1} width={w * 0.14} height="2" fill={C.gold} opacity="0.8" />
        </g>
      ))}
      <rect x={cx - w * 0.52} y={baseY - 3} width={w * 1.04} height="3" fill={C.stoneDeep} />
      {/* Chhajja: a sloping eave, its shadow under it */}
      <path d={`M${cx - w * 0.64} ${eaveY} L${cx - w * 0.5} ${eaveY - w * 0.1} H${cx + w * 0.5} L${cx + w * 0.64} ${eaveY} Z`} fill="url(#pal-ivory)" />
      <rect x={cx - w * 0.6} y={eaveY} width={w * 1.2} height="2.6" fill={C.shadow} opacity="0.38" />
      <rect x={cx - w * 0.5} y={eaveY - w * 0.1} width={w} height="1.2" fill={C.gold} />
      <rect x={cx - w * 0.46} y={domeY} width={w * 0.92} height={w * 0.06} fill="url(#pal-ivory)" />
      <path d={dome} fill="url(#pal-dome)" />
      {/* Lotus petals round the dome's foot */}
      <path
        d={Array.from({ length: 7 }, (_, i) => {
          const x0 = cx - dw + (i * 2 * dw) / 7;
          const x1 = x0 + (2 * dw) / 7;
          return `M${r1(x0)} ${r1(domeY)} Q${r1((x0 + x1) / 2)} ${r1(domeY - w * 0.12)} ${r1(x1)} ${r1(domeY)}`;
        }).join(' ')}
        fill="none"
        stroke={C.gold}
        strokeWidth="0.9"
        strokeOpacity="0.85"
      />
      <path d={dome} fill="none" stroke={C.rim} strokeOpacity="0.7" strokeWidth="1.2" />
      <rect x={cx - 0.9} y={domeY - dh - w * 0.2} width="1.8" height={w * 0.2} fill={C.goldDeep} />
      <circle cx={cx} cy={domeY - dh - w * 0.04} r={w * 0.045} fill="url(#pal-gold)" />
      <circle cx={cx} cy={domeY - dh - w * 0.14} r={w * 0.035} fill="url(#pal-gold)" />
    </g>
  );
}

/** Pilaster: sandstone base, ivory shaft with gold bands, and a gilded capital under a bracket. */
function Pilaster({ x, top, bottom, w = 14 }) {
  return (
    <g>
      <rect x={x - w / 2 - 3} y={top} width={w + 6} height="6" fill="url(#pal-gold)" />
      <path d={`M${x - w / 2 - 3} ${top + 6} L${x - w / 2} ${top + 10} H${x + w / 2} L${x + w / 2 + 3} ${top + 6} Z`} fill={C.stoneDeep} />
      <rect x={x - w / 2} y={top + 10} width={w} height={bottom - top - 18} fill="url(#pal-ivory)" />
      <rect x={x + w / 2 - 3} y={top + 10} width="3" height={bottom - top - 18} fill={C.shadow} opacity="0.16" />
      <rect x={x - w / 2 + 2} y={top + 10} width="1.6" height={bottom - top - 18} fill="#FFFFFF" opacity="0.5" />
      {[0.32, 0.62].map((f) => (
        <rect key={f} x={x - w / 2 - 0.5} y={top + 10 + (bottom - top - 18) * f} width={w + 1} height="1.6" fill={C.gold} />
      ))}
      <rect x={x - w / 2 - 3} y={bottom - 8} width={w + 6} height="8" fill="url(#pal-wall-dark)" />
    </g>
  );
}

/** Jharokha: a balconied window under a curved bangaldar canopy, lamp-lit behind its jaali. */
function Jharokha({ cx, y, w = 50, clip }) {
  const l = cx - w * 0.36;
  const r = cx + w * 0.36;
  const spring = y + w * 0.5;
  const sill = y + w * 0.98;
  const opening = cuspedArch(l, r, spring, sill, 5, 1.05);
  return (
    <g>
      {/* Window surround in ivory marble with a fine gold line */}
      <rect x={cx - w * 0.48} y={y + w * 0.16} width={w * 0.96} height={w * 0.86} fill="url(#pal-ivory)" />
      <rect x={cx - w * 0.44} y={y + w * 0.2} width={w * 0.88} height={w * 0.78} fill="none" stroke={C.gold} strokeWidth="0.8" />
      <clipPath id={clip}>
        <path d={opening} />
      </clipPath>
      <path d={opening} fill="url(#pal-niche)" />
      <path
        clipPath={`url(#${clip})`}
        d={Array.from({ length: 9 }, (_, i) => {
          const o = -w * 0.6 + i * w * 0.15;
          return `M${r1(cx + o)} ${y}L${r1(cx + o + w)} ${y + w}M${r1(cx - o)} ${y}L${r1(cx - o - w)} ${y + w}`;
        }).join('')}
        fill="none"
        stroke={C.burgundy}
        strokeOpacity="0.55"
        strokeWidth="0.9"
      />
      <path d={opening} fill="none" stroke={C.burgundy} strokeOpacity="0.7" strokeWidth="1.4" />
      {/* Bangaldar canopy: a curved roof with a gilded edge and two little finials */}
      <path
        d={`M${cx - w * 0.62} ${y + w * 0.2} Q${cx} ${y - w * 0.26} ${cx + w * 0.62} ${y + w * 0.2} L${cx + w * 0.58} ${y + w * 0.27} Q${cx} ${y - w * 0.14} ${cx - w * 0.58} ${y + w * 0.27} Z`}
        fill="url(#pal-ivory)"
      />
      <path d={`M${cx - w * 0.62} ${y + w * 0.2} Q${cx} ${y - w * 0.26} ${cx + w * 0.62} ${y + w * 0.2}`} fill="none" stroke={C.gold} strokeWidth="1.2" />
      <path d={`M${cx - w * 0.58} ${y + w * 0.27} Q${cx} ${y - w * 0.14} ${cx + w * 0.58} ${y + w * 0.27}`} fill="none" stroke={C.shadow} strokeOpacity="0.3" strokeWidth="1.4" />
      <circle cx={cx} cy={y - w * 0.06} r={w * 0.05} fill="url(#pal-gold)" />
      {/* Balcony ledge on three brackets, its shadow on the wall */}
      <rect x={cx - w * 0.56} y={sill} width={w * 1.12} height={w * 0.08} fill="url(#pal-ivory)" />
      <rect x={cx - w * 0.56} y={sill} width={w * 1.12} height="1" fill={C.gold} />
      {[-0.4, 0, 0.4].map((s) => (
        <path key={s} d={`M${cx + s * w - w * 0.06} ${sill + w * 0.08} L${cx + s * w} ${sill + w * 0.22} L${cx + s * w + w * 0.06} ${sill + w * 0.08} Z`} fill={C.stoneDeep} />
      ))}
      <rect x={cx - w * 0.52} y={sill + w * 0.08} width={w * 1.04} height="2.4" fill={C.shadow} opacity="0.3" />
    </g>
  );
}

/** Brass lantern on a chain, its glass warm, its light breathing slowly. `y` is the hook. */
function Lantern({ x, y, s = 1, animate, delay = 0 }) {
  return (
    <g>
      <circle
        cx={x}
        cy={y + 27 * s}
        r={34 * s}
        fill="url(#pal-lamp)"
        className={animate ? 'amb amb-glow' : undefined}
        style={animate ? { '--dur': '5.5s', '--delay': `${delay}s` } : undefined}
      />
      <line x1={x} y1={y} x2={x} y2={y + 14 * s} stroke={C.goldDeep} strokeWidth={1.1 * s} />
      <path d={`M${x - 5 * s} ${y + 18 * s} Q${x} ${y + 11 * s} ${x + 5 * s} ${y + 18 * s} Z`} fill="url(#pal-gold)" />
      <path
        d={`M${x - 6 * s} ${y + 18 * s} H${x + 6 * s} L${x + 7.5 * s} ${y + 25 * s} L${x + 5.5 * s} ${y + 34 * s} H${x - 5.5 * s} L${x - 7.5 * s} ${y + 25 * s} Z`}
        fill="url(#pal-glass)"
        stroke={C.goldDeep}
        strokeWidth={1 * s}
      />
      <path d={`M${x - 2.2 * s} ${y + 18 * s} V${y + 34 * s} M${x + 2.2 * s} ${y + 18 * s} V${y + 34 * s}`} stroke={C.goldDeep} strokeWidth={0.6 * s} strokeOpacity="0.8" />
      <circle cx={x} cy={y + 26 * s} r={2 * s} fill="#FFF7DA" />
      <path d={`M${x - 4 * s} ${y + 34 * s} L${x} ${y + 40 * s} L${x + 4 * s} ${y + 34 * s} Z`} fill="url(#pal-gold)" />
    </g>
  );
}

/** A row of small lamp-lit arched niches, for walls and the plinth. */
function Niches({ from, to, y, h, w, step, lit = 0.5 }) {
  const items = [];
  for (let x = from; x <= to; x += step) items.push(x);
  return (
    <g>
      {items.map((x, i) => {
        const arch = `M${x - w / 2} ${y + h} V${y + w * 0.5} A${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${y + w * 0.5} V${y + h} Z`;
        const glow = (i * 7) % 10 < lit * 10;
        return (
          <g key={x}>
            <path d={arch} fill={glow ? 'url(#pal-niche)' : '#7A3E26'} opacity={glow ? 0.95 : 0.5} />
            <path d={arch} fill="none" stroke={C.shadow} strokeOpacity="0.35" strokeWidth="0.8" />
          </g>
        );
      })}
    </g>
  );
}

/**
 * Placeholder: a grand royal palace entrance at golden hour. A curvilinear main tower with its
 * two flanking towers, a stepped roof over the entrance hall with ivory chhatris, side shrines
 * and corner bastions on crenellated walls, jharokha balconies, and at the centre an ivory
 * portal framing a cusped, lamp-lit doorway with lanterns hanging either side.
 * Doorway bottom-centre sits at (720, 640) on the plinth; steps descend to the courtyard
 * horizon at y = 700.
 */
export default function TempleArt({ animate = true }) {
  const uid = useId().replace(/:/g, '');
  const door = cuspedArch(684, 756, 598, 640, 7, 1.22);
  const doorFrame = cuspedArch(676, 764, 598, 640, 7, 1.22);
  return (
    <ArtBoard>
      <defs>
        {/* Sandstone turning round a tower: shaded at both flanks, lit in the middle */}
        <linearGradient id="pal-vol" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#A8673F" />
          <stop offset="0.16" stopColor="#CD9465" />
          <stop offset="0.42" stopColor="#E8BC89" />
          <stop offset="0.56" stopColor="#ECC391" />
          <stop offset="0.8" stopColor="#D0976A" />
          <stop offset="1" stopColor="#9E5E3A" />
        </linearGradient>
        <linearGradient id="pal-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E7BB8A" />
          <stop offset="1" stopColor="#C88A5B" />
        </linearGradient>
        <linearGradient id="pal-wall-dark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#C68A5D" />
          <stop offset="1" stopColor="#9E6241" />
        </linearGradient>
        <linearGradient id="pal-ivory" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FCF5E6" />
          <stop offset="1" stopColor="#E2CDA6" />
        </linearGradient>
        <linearGradient id="pal-dome" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#CBAE80" />
          <stop offset="0.36" stopColor="#F8EEDA" />
          <stop offset="0.55" stopColor="#FFF8EA" />
          <stop offset="1" stopColor="#C2A273" />
        </linearGradient>
        <linearGradient id="pal-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F3E0A0" />
          <stop offset="0.45" stopColor="#C9A75E" />
          <stop offset="1" stopColor="#7E6128" />
        </linearGradient>
        <linearGradient id="pal-flag" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#C95A16" />
          <stop offset="1" stopColor="#F29A3E" />
        </linearGradient>
        <linearGradient id="pal-ao" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.shadow} stopOpacity="0" />
          <stop offset="1" stopColor={C.shadow} stopOpacity="0.4" />
        </linearGradient>
        {/* Distance haze, by height on the board: the tops of the towers stand back in the light */}
        <linearGradient id="pal-haze" gradientUnits="userSpaceOnUse" x1="0" y1="120" x2="0" y2="520">
          <stop offset="0" stopColor="#FFF0D4" stopOpacity="0.22" />
          <stop offset="0.5" stopColor="#FCE6C2" stopOpacity="0.08" />
          <stop offset="1" stopColor="#FCE6C2" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="pal-door-glow" cx="0.5" cy="0.85" r="0.9">
          <stop offset="0" stopColor="#FFFBEA" />
          <stop offset="0.35" stopColor="#FFE7AD" />
          <stop offset="0.75" stopColor="#F7BC69" />
          <stop offset="1" stopColor="#DE8D45" />
        </radialGradient>
        <radialGradient id="pal-door-halo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFE3A0" stopOpacity="0.75" />
          <stop offset="1" stopColor="#FFE3A0" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="pal-lamp" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFE9A8" stopOpacity="0.9" />
          <stop offset="0.35" stopColor="#FFC46B" stopOpacity="0.38" />
          <stop offset="1" stopColor="#FFB04A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="pal-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF2C8" />
          <stop offset="1" stopColor="#F4A24A" />
        </linearGradient>
        <radialGradient id="pal-niche" cx="0.5" cy="0.8" r="0.75">
          <stop offset="0" stopColor="#FFE8AE" />
          <stop offset="0.6" stopColor="#F0A65A" />
          <stop offset="1" stopColor="#B3622F" />
        </radialGradient>
        <linearGradient id="pal-step" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FBF2E0" />
          <stop offset="1" stopColor="#E6D1AC" />
        </linearGradient>
        <radialGradient id="pal-step-light" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFE6A8" stopOpacity="0.7" />
          <stop offset="0.5" stopColor="#FFE6A8" stopOpacity="0.3" />
          <stop offset="1" stopColor="#FFE6A8" stopOpacity="0" />
        </radialGradient>
        {/* Sandstone laid in courses: fine joints, each with a lit arris above it */}
        <pattern id="pal-ashlar" width="28" height="16" patternUnits="userSpaceOnUse">
          <path d="M0 0.5 H28 M0 8.5 H28" stroke={C.shadow} strokeOpacity="0.13" strokeWidth="0.8" />
          <path d="M0 1.4 H28 M0 9.4 H28" stroke="#FFE6BE" strokeOpacity="0.16" strokeWidth="0.6" />
          <path d="M0.5 0 V8 M14.5 8 V16" stroke={C.shadow} strokeOpacity="0.11" strokeWidth="0.8" />
        </pattern>
        <clipPath id={`${uid}-door`}>
          <path d={door} />
        </clipPath>
      </defs>

      {/* ── Far: the walls and their bastions ── */}
      <g>
        <rect x="300" y="596" width="840" height="44" fill="url(#pal-wall)" />
        <rect x="300" y="596" width="840" height="44" fill="url(#pal-ashlar)" />
        <Niches from={326} to={500} y={606} h={26} w={11} step={29} lit={0.4} />
        <Niches from={940} to={1114} y={606} h={26} w={11} step={29} lit={0.4} />
        {/* Kangura crenellations, each tipped with gold */}
        <path d={Array.from({ length: 30 }, (_, i) => `M${304 + i * 28} 596q10 -15 20 0Z`).join('')} fill="#E2B282" />
        <path d={ellipsesPath(Array.from({ length: 30 }, (_, i) => [314 + i * 28, 584, 1.3, 1.3]))} fill={C.gold} />
        <rect x="300" y="596" width="840" height="2" fill={C.goldLight} opacity="0.7" />
        <rect x="300" y="598" width="840" height="3" fill={C.shadow} opacity="0.15" />
        {/* Corner bastions crowned with small chhatris */}
        {[300, 1140].map((x) => (
          <g key={x}>
            <rect x={x - 22} y="562" width="44" height="78" fill="url(#pal-vol)" />
            <rect x={x - 22} y="562" width="44" height="78" fill="url(#pal-ashlar)" />
            <rect x={x - 25} y="560" width="50" height="5" fill="url(#pal-wall-dark)" />
            <rect x={x - 25} y="560" width="50" height="1.2" fill={C.gold} />
            <path d={cuspedArch(x - 7, x + 7, 598, 618, 5, 1)} fill="url(#pal-niche)" />
            <Chhatri cx={x} baseY={560} w={40} />
          </g>
        ))}
      </g>

      {/* ── Side shrines on the walls ── */}
      {[440, 1000].map((cx) => (
        <g key={cx}>
          <rect x={cx - 64} y="576" width="128" height="64" fill="url(#pal-vol)" />
          <rect x={cx - 64} y="576" width="128" height="64" fill="url(#pal-ashlar)" />
          <rect x={cx - 68} y="574" width="136" height="5" fill="url(#pal-wall-dark)" />
          <rect x={cx - 68} y="574" width="136" height="1.2" fill={C.goldLight} />
          <path d={cuspedArch(cx - 18, cx + 18, 612, 640, 5, 1.1)} fill={C.burgundy} opacity="0.85" />
          <path d={cuspedArch(cx - 14, cx + 14, 613, 640, 5, 1.1)} fill="url(#pal-niche)" />
          <Shikhara cx={cx} baseY={576} hw={56} h={150} />
        </g>
      ))}

      {/* ── The main towers: the two flanking towers, then the great one ── */}
      <Shikhara cx={620} baseY={480} hw={62} h={176} />
      <Shikhara cx={820} baseY={480} hw={62} h={176} />
      <rect x="580" y="470" width="280" height="80" fill="url(#pal-vol)" />
      <rect x="580" y="470" width="280" height="80" fill="url(#pal-ashlar)" />
      <Shikhara cx={720} baseY={482} hw={124} h={310} flag={1.25} animate={animate} greatArch />

      {/* ── The entrance hall: stepped roof, chhatris at its corners ── */}
      <TieredRoof cx={720} baseY={552} width={400} />
      <Finial cx={720} y={552 - 5 * 17} hw={34} />
      <Chhatri cx={548} baseY={552} w={58} />
      <Chhatri cx={892} baseY={552} w={58} />

      {/* Hall front: a cornice with a gilded bead frieze, sandstone coursed and shaded at its ends */}
      <rect x="518" y="544" width="404" height="12" fill="url(#pal-wall-dark)" />
      <rect x="518" y="544" width="404" height="1.6" fill={C.goldLight} />
      <rect x="530" y="556" width="380" height="84" fill="url(#pal-wall)" />
      <rect x="530" y="556" width="380" height="84" fill="url(#pal-ashlar)" />
      <rect x="530" y="556" width="380" height="6" fill={C.shadow} opacity="0.28" />
      <path d={ellipsesPath(Array.from({ length: 47 }, (_, i) => [534 + i * 8, 550, 1.5, 1.5]))} fill={C.gold} opacity="0.85" />
      <rect x="530" y="556" width="34" height="84" fill={C.shadow} opacity="0.12" />
      <rect x="876" y="556" width="34" height="84" fill={C.shadow} opacity="0.16" />

      {[540, 900, 642, 798].map((x) => (
        <Pilaster key={x} x={x} top={556} bottom={640} w={x === 540 || x === 900 ? 14 : 12} />
      ))}
      <Jharokha cx={592} y={562} w={52} clip={`${uid}-j1`} />
      <Jharokha cx={848} y={562} w={52} clip={`${uid}-j2`} />

      {/* ── The portal: ivory marble frame, gold inlay, the cusped doorway full of light ── */}
      <ellipse cx="720" cy="612" rx="140" ry="82" fill="url(#pal-door-halo)" />
      <rect x="656" y="532" width="128" height="108" fill="url(#pal-ivory)" />
      <rect x="656" y="532" width="128" height="3" fill={C.gold} />
      <rect x="661" y="537" width="118" height="103" fill="none" stroke={C.gold} strokeWidth="1.2" />
      <rect x="665" y="541" width="110" height="99" fill="none" stroke={C.gold} strokeWidth="0.6" strokeOpacity="0.7" />
      <rect x="772" y="532" width="12" height="108" fill={C.shadow} opacity="0.1" />
      {/* Crenellated crest with two little guldasta finials */}
      <path d={Array.from({ length: 7 }, (_, i) => `M${660 + i * 17.5} 532q7 -10 14 0Z`).join('')} fill="#F8EEDA" stroke={C.gold} strokeWidth="0.6" />
      {[658, 782].map((x) => (
        <g key={x}>
          <rect x={x - 3} y="518" width="6" height="16" fill="url(#pal-ivory)" />
          <circle cx={x} cy="516" r="4" fill="url(#pal-gold)" />
          <path d={`M${x - 1} 512 L${x} 504 L${x + 1} 512 Z`} fill={C.goldDeep} />
        </g>
      ))}
      {/* Spandrel rosettes */}
      {[683, 757].map((x) => (
        <g key={x}>
          <circle cx={x} cy="550" r="5.5" fill="none" stroke={C.gold} strokeWidth="0.9" />
          {Array.from({ length: 8 }, (_, i) => (
            <ellipse key={i} cx={x} cy={546.6} rx="1.2" ry="2.7" fill={C.red} opacity="0.75" transform={`rotate(${i * 45} ${x} 550)`} />
          ))}
          <circle cx={x} cy="550" r="1.3" fill={C.gold} />
        </g>
      ))}
      {/* Burgundy reveal round the opening, then the light within */}
      <path d={doorFrame} fill={C.burgundy} />
      <path d={doorFrame} fill="none" stroke={C.gold} strokeWidth="1.6" />
      <path
        d={door}
        fill="url(#pal-door-glow)"
        className={animate ? 'amb amb-breathe' : undefined}
        style={animate ? { '--dur': '6s' } : undefined}
      />
      <g clipPath={`url(#${uid}-door)`}>
        {/* A glimpse inside: an inner arch and the lit floor running back */}
        <path d={cuspedArch(702, 738, 606, 640, 5, 1.2)} fill="#FFF6DA" opacity="0.55" />
        <path d="M684 640 L708 622 H732 L756 640 Z" fill="#FFE2A0" opacity="0.5" />
        <path d={door} fill="none" stroke="#B5652E" strokeOpacity="0.35" strokeWidth="5" />
      </g>
      {/* Marigold toran across the doorway, with mango leaves */}
      {Array.from({ length: 6 }, (_, i) => {
        const t = (i + 0.5) / 6;
        const x = 690 + t * 60;
        const y = 568 + Math.sin(t * Math.PI) * 7;
        return <path key={`l${i}`} d={`M${r1(x)} ${r1(y)} q2.4 6.5 0 11 q-2.4 -4.5 0 -11 Z`} fill="#4E6B26" />;
      })}
      {Array.from({ length: 11 }, (_, i) => {
        const t = i / 10;
        return <circle key={i} cx={r1(689 + t * 62)} cy={r1(571 + Math.sin(t * Math.PI) * 8)} r="3" fill={i % 2 ? '#F2B01E' : '#E8791C'} stroke="#B3540E" strokeOpacity="0.4" strokeWidth="0.5" />;
      })}
      {/* Lanterns either side of the doorway */}
      <Lantern x={669} y={544} s={0.9} animate={animate} />
      <Lantern x={771} y={544} s={0.9} animate={animate} delay={-2.6} />

      {/* ── Plinth (jagati) with lit niches, and the marble steps catching the doorway's light ── */}
      <rect x="290" y="640" width="860" height="14" fill="url(#pal-wall-dark)" />
      <rect x="290" y="640" width="860" height="1.8" fill={C.goldLight} />
      <rect x="290" y="650" width="860" height="1" fill={C.gold} opacity="0.7" />
      <rect x="282" y="654" width="876" height="46" fill="url(#pal-wall)" />
      <rect x="282" y="654" width="876" height="46" fill="url(#pal-ashlar)" />
      <rect x="282" y="654" width="876" height="5" fill={C.shadow} opacity="0.3" />
      <Niches from={312} to={592} y={666} h={24} w={10} step={28} lit={0.7} />
      <Niches from={848} to={1128} y={666} h={24} w={10} step={28} lit={0.7} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={666 - i * 11} y={654 + i * 11.5} width={108 + i * 22} height="11.5" fill="url(#pal-step)" />
          <rect x={666 - i * 11} y={654 + i * 11.5 + 9} width={108 + i * 22} height="2.5" fill={C.shadow} opacity="0.2" />
          <rect x={666 - i * 11} y={654 + i * 11.5} width={108 + i * 22} height="1.4" fill="#FFFFFF" opacity="0.75" />
        </g>
      ))}
      <ellipse cx="720" cy="652" rx="120" ry="48" fill="url(#pal-step-light)" />
      {/* Gold-capped balustrade posts flanking the steps */}
      {[624, 816].map((x) => (
        <g key={x}>
          <rect x={x - 5} y="646" width="10" height="54" fill="url(#pal-ivory)" />
          <rect x={x - 7} y="644" width="14" height="4" fill="url(#pal-gold)" />
          <circle cx={x} cy="640" r="4" fill="url(#pal-gold)" />
        </g>
      ))}
    </ArtBoard>
  );
}
