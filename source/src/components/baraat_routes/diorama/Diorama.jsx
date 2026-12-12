import { memo, useMemo } from 'react';
import { Hamlet, KunriMarker, Palm, Pavilion, Procession, Trees, Wraps } from './art';
import { byLength, pointOn } from './layout';

/**
 * The miniature landscape: a sandstone board seen from a high three-quarter angle, in CSS 3D.
 *
 *   ground    one SVG on the board's top: sand, fields, gardens, a pond, the shadows of every piece
 *   terraces  raised plates (the elevation levels), each lifted on the board's z axis
 *   routes    the two golden journey ribbons, drawn in by their dash offsets as the page scrolls
 *   pieces    houses, trees, pavilions, the Kunri marker and the processions stand upright on the
 *             board and turn to face the camera (.dio-up), so they read as models on a table
 *   plaques   the place names, the couples and their dates, standing above their towns
 *
 * As rendered here it is the finished overview. useJourney moves it on scroll by writing each
 * piece's own transform and opacity (found by its class and data attributes): no React render runs
 * while the page scrolls or the pointer moves.
 */

const r1 = (v) => Math.round(v * 10) / 10;

/** Bounding box of a path written in absolute M/C/L/Z commands. */
function pathBox(d) {
  const n = d.match(/-?\d+(\.\d+)?/g).map(Number);
  const xs = n.filter((_, i) => i % 2 === 0);
  const ys = n.filter((_, i) => i % 2 === 1);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

/** The terrace level (0, 1, 2…) under board point x, y. */
function levelFinder(terraces) {
  if (typeof document === 'undefined' || typeof Path2D === 'undefined') return () => 0;
  const ctx = document.createElement('canvas').getContext('2d');
  const paths = terraces.map(([d, level]) => [new Path2D(d), level]);
  return (x, y) => paths.reduce((top, [p, level]) => (ctx?.isPointInPath(p, x, y) ? Math.max(top, level) : top), 0);
}

/** Shrink a path towards its box's centre: the etched contour lines on a terrace. */
const inset = (d, k) => {
  const [x0, y0, x1, y1] = pathBox(d);
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  return `translate(${r1(cx)} ${r1(cy)}) scale(${k}) translate(${r1(-cx)} ${r1(-cy)})`;
};

const FIELD = ['#E4D3AC', '#DACB9E', '#CFCFA0'];
const KUNRI_WRAP = [{ className: 'dio-kunri' }];
const PAVILION_WRAP = [{ className: 'dio-grow', 'data-d': '0.5' }];
const SHADOW = '#5B3A1E';

/** The board's top surface. */
function Ground({ L, uid, pieces }) {
  const { w, h } = L.board;
  const level1 = L.terraces.filter(([, lv]) => lv === 1);
  return (
    <svg className="dio-ground" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" focusable="false">
      <defs>
        {/* sunlight from the upper left, a deeper sand towards the front right */}
        <linearGradient id={`${uid}-sand`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F4E4C2" />
          <stop offset="0.55" stopColor="#EAD2A4" />
          <stop offset="1" stopColor="#DDBD88" />
        </linearGradient>
        <radialGradient id={`${uid}-sun`} cx="0.24" cy="0.1" r="0.7">
          <stop offset="0" stopColor="#FFF8E8" stopOpacity="0.75" />
          <stop offset="1" stopColor="#FFF8E8" stopOpacity="0" />
        </radialGradient>
        {/* the far side of the board fades into warm air */}
        <linearGradient id={`${uid}-air`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F2E9D6" stopOpacity="0.72" />
          <stop offset="0.42" stopColor="#F2E9D6" stopOpacity="0" />
        </linearGradient>
        <pattern id={`${uid}-furrow`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)">
          <path d="M0 3 H6" stroke="#9C7C4E" strokeOpacity="0.16" strokeWidth="1" />
        </pattern>
      </defs>

      <rect width={w} height={h} fill={`url(#${uid}-sand)`} />
      <rect width={w} height={h} fill={`url(#${uid}-sun)`} />

      {/* wind-combed sand: faint etched ripples, the way an architectural model is engraved */}
      <g fill="none" stroke="#B89552" strokeOpacity="0.16" strokeWidth="1">
        {Array.from({ length: Math.round(h / 46) }, (_, i) => {
          const y = 30 + i * 46;
          return <path key={i} d={`M12 ${y} C${w * 0.25} ${y - 12} ${w * 0.45} ${y + 14} ${w * 0.66} ${y} S${w - 30} ${y - 8} ${w - 12} ${y + 4}`} />;
        })}
      </g>

      {/* fields and their furrows */}
      {L.fields.map(([x, y, fw, fh, tone], i) => (
        <g key={i} transform={`rotate(${i % 2 ? 3 : -4} ${x + fw / 2} ${y + fh / 2})`}>
          <rect x={x} y={y} width={fw} height={fh} rx="4" fill={FIELD[tone]} />
          <rect x={x} y={y} width={fw} height={fh} rx="4" fill={`url(#${uid}-furrow)`} />
          <rect x={x + 0.5} y={y + 0.5} width={fw - 1} height={fh - 1} rx="4" fill="none" stroke="#FFF6E2" strokeOpacity="0.7" />
        </g>
      ))}

      {/* geometric gardens: a hedge, four beds, crossing walks and a small central pool */}
      {L.gardens.map(([cx, cy, s], i) => {
        const x = cx - s / 2;
        const y = cy - s / 2;
        const b = s * 0.08;
        return (
          <g key={i}>
            <rect x={x + 3} y={y + 4} width={s} height={s} rx="3" fill={SHADOW} opacity="0.1" />
            <rect x={x} y={y} width={s} height={s} rx="3" fill="#8E9A60" />
            <rect x={x + b} y={y + b} width={s - 2 * b} height={s - 2 * b} rx="2" fill="#B4BC86" />
            <path d={`M${cx} ${y + b} V${y + s - b} M${x + b} ${cy} H${x + s - b}`} stroke="#F6ECD6" strokeWidth={s * 0.09} />
            <circle cx={cx} cy={cy} r={s * 0.11} fill="#F6ECD6" />
            <circle cx={cx} cy={cy} r={s * 0.07} fill="#8FB0A6" />
            {[
              [-1, -1],
              [1, -1],
              [-1, 1],
              [1, 1],
            ].map(([sx, sy]) => (
              <circle key={`${sx}${sy}`} cx={cx + sx * s * 0.27} cy={cy + sy * s * 0.27} r={s * 0.07} fill="#6F7E45" />
            ))}
            <rect x={x} y={y} width={s} height={s} rx="3" fill="none" stroke="#B89552" strokeOpacity="0.55" />
          </g>
        );
      })}

      {/* a lotus pond */}
      {L.ponds.map(([cx, cy, rx, ry], i) => (
        <g key={i}>
          <ellipse cx={cx} cy={cy} rx={rx + 4} ry={ry + 3} fill="#F7EEDB" stroke="#B89552" strokeOpacity="0.6" />
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#9DB7AC" />
          <ellipse cx={cx - rx * 0.3} cy={cy - ry * 0.35} rx={rx * 0.45} ry={ry * 0.3} fill="#C8DAD0" opacity="0.7" />
          <circle cx={cx + rx * 0.4} cy={cy + 1} r="2.6" fill="#6F8A55" />
          <circle cx={cx + rx * 0.4} cy={cy + 1} r="1.1" fill="#E7A1A0" />
          <circle cx={cx - rx * 0.5} cy={cy + 2} r="2.2" fill="#6F8A55" />
        </g>
      ))}

      {/* the raised terraces' walls (their tops are lifted above in their own layers) */}
      {level1.map(([d], i) => (
        <g key={i}>
          <path d={d} fill={SHADOW} opacity="0.13" transform="translate(7 6)" />
          <path d={d} fill="#CDAA78" />
        </g>
      ))}

      {/* shadows of the standing pieces, cast towards the lower right */}
      {pieces.map(([x, y, rx, ry], i) => (
        <ellipse key={i} cx={r1(x + rx * 0.22)} cy={r1(y + ry * 0.3)} rx={rx} ry={ry} fill={SHADOW} opacity="0.17" />
      ))}

      <rect width={w} height={h} fill={`url(#${uid}-air)`} />

      {/* the board's inlaid border: gold, then a burgundy line */}
      <rect x="7" y="7" width={w - 14} height={h - 14} rx="4" fill="none" stroke="#B89552" strokeWidth="2" />
      <rect x="13" y="13" width={w - 26} height={h - 26} rx="3" fill="none" stroke="#571A1C" strokeOpacity="0.4" strokeWidth="1" />
    </svg>
  );
}

/** One raised terrace: its top plate, a sunlit rim and engraved contour lines, carrying the walls
 *  of the terrace above it. */
function Terrace({ d, level, above }) {
  const [x0, y0, x1, y1] = pathBox(d);
  const pad = 2;
  const box = [x0 - pad, y0 - pad, x1 - x0 + pad * 2, y1 - y0 + pad * 2];
  const top = ['#F3E4C5', '#F7ECD7', '#FBF4E7'][Math.min(level, 3) - 1];
  return (
    <svg
      className="dio-terrace"
      viewBox={box.join(' ')}
      width={box[2]}
      height={box[3]}
      style={{ left: box[0], top: box[1], '--lvl': level }}
      data-lvl={level}
      aria-hidden="true"
      focusable="false"
    >
      <path d={d} fill={top} />
      <path d={d} fill="none" stroke="#B89552" strokeOpacity="0.3" transform={inset(d, 0.82)} />
      <path d={d} fill="none" stroke="#B89552" strokeOpacity="0.2" transform={inset(d, 0.62)} />
      {above.map((a, i) => (
        <g key={i}>
          <path d={a} fill="#5B3A1E" opacity="0.12" transform="translate(6 5)" />
          <path d={a} fill="#D8B888" />
        </g>
      ))}
      <path d={d} fill="none" stroke="#FFF8EA" strokeWidth="1.6" strokeOpacity="0.9" />
    </svg>
  );
}

/** The two journey ribbons: a shadow, a burgundy rim, an antique-gold band and an ivory lane with
 *  its markings (long dashes to the first bride's town, beads to the second's). As the section
 *  scrolls, each layer is drawn in by its dash offset (data-draw) and the markings fade in behind
 *  the drawing; drawn in full by default. */
function Routes({ L, routes }) {
  const { w, h } = L.board;
  const draw = { pathLength: 1, strokeDasharray: '1 1', strokeDashoffset: 0, 'data-draw': '' };
  return (
    <svg className="dio-routes" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" focusable="false">
      {routes.map((r) => (
        <g key={r.key} className={`dio-route dio-route-${r.key}`}>
          <g data-route={r.key} fill="none" strokeLinecap="round">
            {/* lift: the ribbon's shadow on the sand */}
            <path d={r.d} stroke={SHADOW} strokeOpacity="0.2" strokeWidth="13" transform="translate(4 5)" {...draw} />
            {/* soft halo that brightens when the route is highlighted */}
            <g className="dio-glow" stroke="#EBC567">
              <path d={r.d} strokeWidth="36" strokeOpacity="0.16" />
              <path d={r.d} strokeWidth="24" strokeOpacity="0.28" />
            </g>
            <path d={r.d} stroke="#571A1C" strokeWidth="12.5" {...draw} />
            <path d={r.d} stroke="#B89552" strokeWidth="9.6" {...draw} />
            <path d={r.d} stroke="#E2CA82" strokeWidth="9.6" strokeOpacity="0.5" transform="translate(-0.8 -1)" {...draw} />
            <path d={r.d} stroke="#FBF3E1" strokeWidth="4.6" {...draw} />
            <path
              data-marks=""
              d={r.d}
              stroke="#8E3025"
              strokeWidth={r.dash ? 1.6 : 2.6}
              strokeLinecap={r.dash ? 'butt' : 'round'}
              strokeDasharray={r.dash ? '8 6' : '0.1 7'}
            />
            {/* a travelling gleam, only while the route is highlighted */}
            <path className="dio-shimmer" d={r.d} stroke="#FFF6D8" strokeWidth="5" pathLength="1" />
          </g>
          {/* the bead of light at the tip of the drawing route */}
          <circle data-tip="" r="5.5" cx={r.pts[0][0]} cy={r.pts[0][1]} fill="#FFF3CF" stroke="#B89552" strokeWidth="1.4" opacity="0" />
        </g>
      ))}
    </svg>
  );
}

/** A standing piece at board point x, y: lifted onto its terrace, it grows into place with the land
 *  (`order` 0–1 staggers it from the centre outwards). */
function Up({ x, y, lift = 0, order = 0, className = '', children }) {
  return (
    <div className={`dio-up ${className}`} style={{ left: r1(x), top: r1(y), '--lvl': lift }} data-lvl={lift}>
      <Wraps.Provider value={[{ className: 'dio-grow', 'data-d': order.toFixed(2) }]}>{children}</Wraps.Provider>
    </div>
  );
}

/** A place's plaque: town, then (for the brides' towns) the couple and the wedding day. */
function Plaque({ place, town, caption, couple, day, rise }) {
  return (
    <button type="button" className={`dio-plaque dio-plaque-${place}`} style={{ bottom: rise }} data-place={place} aria-pressed="false">
      <span className="dio-plaque-in">
        <span className="dio-plaque-town">{town}</span>
        {couple ? (
          <>
            <span className="dio-plaque-names" dir="ltr">
              {couple}
            </span>
            <span className="dio-plaque-rule" aria-hidden="true" />
            <span className="dio-plaque-date">{day}</span>
          </>
        ) : (
          <span className="dio-plaque-caption">{caption}</span>
        )}
      </span>
      <span className="dio-plaque-stem" aria-hidden="true" />
    </button>
  );
}

function DioramaInner({ L, uid, text }) {
  const scene = useMemo(() => {
    const levelAt = levelFinder(L.terraces);
    const [kx, ky] = L.kunri;
    const far = Math.hypot(L.board.w, L.board.h) / 2;
    const order = (x, y) => Math.min(1, Math.hypot(x - kx, y - ky) / far);

    const routes = ['mithi', 'karachi'].map((key, i) => {
      // where each procession stands when the journey is shown in full
      const end = byLength(L.routes[key])(L.troupe.to);
      return { key, ...L.routes[key], dash: i === 0, flip: pointOn(L.routes[key], 0.35).dx < 0, end: [r1(end.x), r1(end.y)] };
    });

    // houses around Kunri and around each bride's pavilion
    const S = L.scale;
    const hamlets = [
      ...L.hamlets.map(([x, y, seed, count, haze]) => ({ x, y, seed, count, haze })),
      { x: kx - 48 * S, y: ky - 14, seed: 21, count: 3, haze: 0.04 },
      { x: kx + 50 * S, y: ky - 16, seed: 23, count: 3, haze: 0.04 },
      ...Object.values(L.places).flatMap(({ at: [x, y] }, i) => [
        { x: x - 56 * S, y: y - 14, seed: 31 + i * 4, count: 2, haze: 0.2 },
        { x: x + 58 * S, y: y - 10, seed: 33 + i * 4, count: 2, haze: 0.2 },
      ]),
    ];

    const shadows = [
      ...hamlets.map(({ x, y, count }) => [x + 6 * S, y, (14 + count * 9) * S, 6 * S]),
      ...L.trees.map(([x, y, , count]) => [x + 3 * S, y, (5 + count * 6) * S, 4 * S]),
      ...L.palms.map(([x, y]) => [x + 3 * S, y, 8 * S, 3 * S]),
      ...Object.values(L.places).map(({ at: [x, y] }) => [x + 6 * S, y - 3, 40 * S, 9 * S]),
      [kx + 4 * S, ky, 20 * S, 6 * S],
    ];

    const terraces = L.terraces.map(([d, level]) => ({
      d,
      level,
      above: L.terraces.filter(([d2, l2]) => {
        if (l2 !== level + 1) return false;
        const [x0, y0, x1, y1] = pathBox(d2);
        return levelAt((x0 + x1) / 2, (y0 + y1) / 2) >= level;
      }).map(([d2]) => d2),
    }));

    return { levelAt, order, routes, hamlets, shadows, terraces };
  }, [L]);

  const { levelAt, order, routes, hamlets, shadows, terraces } = scene;
  const [kx, ky] = L.kunri;
  const S = L.scale;
  const s = L.troupe.scale;

  return (
    <div className="dio-board" style={{ '--bw': `${L.board.w}px`, '--bh': `${L.board.h}px`, '--bd': `${L.board.depth}px` }}>
      {/* the board's own body: a soft contact shadow, then its sandstone edges */}
      <div className="dio-underlay" aria-hidden="true" />
      <div className="dio-edge dio-edge-front" aria-hidden="true" />
      <div className="dio-edge dio-edge-left" aria-hidden="true" />
      <div className="dio-edge dio-edge-right" aria-hidden="true" />

      <Ground L={L} uid={uid} pieces={shadows} />
      {terraces.map((t, i) => (
        <Terrace key={i} {...t} />
      ))}

      {/* glows on the sand: Kunri always, the brides' towns as their route arrives */}
      <div className="dio-pool dio-pool-kunri" style={{ left: kx, top: ky, '--lvl': levelAt(kx, ky) }} data-lvl={levelAt(kx, ky)} data-pool="kunri" aria-hidden="true">
        <span />
      </div>
      {routes.map((r) => {
        const [x, y] = L.places[r.key].at;
        const lvl = levelAt(x, y);
        return (
          <div key={r.key} className={`dio-pool dio-pool-${r.key}`} style={{ left: x, top: y, '--lvl': lvl }} data-lvl={lvl} data-pool={r.key} aria-hidden="true">
            <span />
          </div>
        );
      })}

      <Routes L={L} routes={routes} />

      {/* the landscape's standing pieces */}
      {L.trees.map(([x, y, seed, count, haze], i) => (
        <Up key={`t${i}`} x={x} y={y} lift={levelAt(x, y)} order={order(x, y)}>
          <Trees seed={seed} count={count} haze={haze} scale={S} />
        </Up>
      ))}
      {L.palms.map(([x, y, haze], i) => (
        <Up key={`p${i}`} x={x} y={y} lift={levelAt(x, y)} order={order(x, y)}>
          <Palm haze={haze} flip={x > kx} scale={S} />
        </Up>
      ))}
      {hamlets.map(({ x, y, seed, count, haze }, i) => (
        <Up key={`h${i}`} x={x} y={y} lift={levelAt(x, y)} order={order(x, y)}>
          <Hamlet seed={seed} count={count} haze={haze} scale={S} />
        </Up>
      ))}

      {/* the baraats on their way (placed along their routes by the scroll) */}
      {routes.map((r) => (
        <div
          key={r.key}
          className="dio-walk-shadow"
          data-walk-shadow={r.key}
          aria-hidden="true"
          style={{ '--ws': s, transform: `translate3d(${r.end[0]}px, ${r.end[1]}px, 1px)` }}
        />
      ))}
      {routes.map((r) => (
        <div
          key={r.key}
          className="dio-up dio-walk"
          data-walk={r.key}
          style={{ transform: `translate3d(${r.end[0]}px, ${r.end[1]}px, 0) rotateX(${-L.camera.pitch}deg)` }}
        >
          <Wraps.Provider value={[{ className: 'dio-troupe', 'data-troupe': r.key }, { className: 'dio-gait' }]}>
            <Procession flip={r.flip} scale={s} />
          </Wraps.Provider>
        </div>
      ))}

      {/* the places: Kunri at the heart, then the two brides' towns */}
      <div className="dio-up dio-place dio-place-kunri" style={{ left: kx, top: ky }} data-place="kunri">
        <Wraps.Provider value={KUNRI_WRAP}>
          <KunriMarker scale={S} />
        </Wraps.Provider>
        <Plaque place="kunri" town={text.kunri} caption={text.start} rise={Math.round(96 * S + 2)} />
      </div>
      {routes.map((r, i) => {
        const p = L.places[r.key];
        const d = text.days[i] || {};
        return (
          <div
            key={r.key}
            className={`dio-up dio-place dio-place-${r.key}`}
            style={{ left: p.at[0], top: p.at[1], '--lvl': levelAt(p.at[0], p.at[1]) }}
            data-place={r.key}
            data-lvl={levelAt(p.at[0], p.at[1])}
          >
            <Wraps.Provider value={PAVILION_WRAP}>
              <Pavilion scale={S} />
            </Wraps.Provider>
            <Plaque place={r.key} town={d.town} couple={d.couple} day={d.day} rise={Math.round(76 * S + 2)} />
          </div>
        );
      })}
    </div>
  );
}

export default memo(DioramaInner);
