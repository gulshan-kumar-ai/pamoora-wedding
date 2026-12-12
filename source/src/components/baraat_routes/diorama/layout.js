/**
 * The two compositions of the baraat diorama, in board units (CSS pixels before the board is fitted
 * to the screen). The landscape is a symbolic wedding illustration, not a map: the towns sit where
 * the story needs them (Kunri at the heart, the two brides' towns at equal distance either side) and
 * the routes are ribbons of the journey, not road alignments.
 *
 *   wide  desktop and tablets: a broad board seen from a high three-quarter angle
 *   tall  phones: a narrower, deeper board with fewer pieces and a flatter camera
 *
 * Every placed piece is [x, y] on the board's top surface (y grows towards the viewer).
 */

/** A cubic Bézier route as numbers, so the processions can be placed on it without the DOM. */
const route = (from, c1, c2, to) => ({
  pts: [from, c1, c2, to],
  d: `M${from.join(' ')} C${c1.join(' ')} ${c2.join(' ')} ${to.join(' ')}`,
});

/** A smooth, slightly irregular closed outline around cx, cy: one contour of a terraced hill. */
function blob(cx, cy, rx, ry, seed = 1, wobble = 0.11, n = 9) {
  const f = (v) => Math.round(v * 10) / 10;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const k = 1 + wobble * Math.sin(i * 2.7 + seed * 1.9);
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
  });
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i += 1) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(p2[0])} ${f(p2[1])}`;
  }
  return `${d} Z`;
}

/** A hill of `levels` stacked contours, each smaller and a little further back on the board. */
const hill = (cx, cy, rx, ry, levels, seed) =>
  Array.from({ length: levels }, (_, i) => {
    const k = 1 - i * (0.62 / levels);
    return [blob(cx + i * 3, cy - i * ry * 0.16, rx * k, ry * k, seed + i), i + 1];
  });

export const LAYOUTS = {
  wide: {
    board: { w: 960, h: 560, depth: 40 },
    // the box the board is fitted into: room above the board for the plaques
    fit: { w: 1090, h: 600 },
    boardTop: 36, // where the board's centre sits below the fit box's centre
    scale: 1.45, // the standing pieces
    camera: { pitch: 54, persp: 1500, far: { pitch: 68, zoom: 0.8, yaw: -10, lift: -60 }, near: { zoom: 1.07, lift: -90 } },
    kunri: [480, 392],
    places: {
      mithi: { at: [786, 216] },
      karachi: { at: [174, 216] },
    },
    routes: {
      mithi: route([502, 398], [610, 412], [736, 336], [782, 238]),
      karachi: route([458, 398], [350, 412], [224, 336], [178, 238]),
    },
    // the two processions travel this part of their route as the section scrolls in
    troupe: { from: 0.26, to: 0.46, scale: 0.84 },
    // raised ground: [path, level] — a terraced hill behind Kunri, a platform under each bride's town
    terraces: [...hill(482, 84, 190, 62, 3, 1), [blob(172, 198, 122, 30, 5, 0.06), 1], [blob(788, 198, 122, 30, 8, 0.06), 1]],
    // geometric gardens (char-bagh): [x, y, size]
    gardens: [
      [318, 476, 72],
      [642, 476, 72],
    ],
    // field patchwork: [x, y, w, h, tone]
    fields: [
      [34, 292, 104, 62, 0], [42, 366, 92, 56, 1], [168, 452, 80, 48, 2],
      [822, 292, 104, 62, 1], [826, 366, 92, 56, 0], [712, 452, 80, 48, 2],
      [300, 232, 64, 40, 2], [596, 232, 64, 40, 2],
    ],
    ponds: [[480, 486, 34, 13]],
    hamlets: [
      // [x, y, seed, houses, haze]
      [392, 92, 3, 3, 0.36],
      [580, 86, 5, 3, 0.38],
      [74, 492, 11, 3, 0.02],
      [886, 492, 13, 3, 0.02],
    ],
    // trees: [x, y, seed, count, haze]
    trees: [
      [306, 318, 1, 2, 0.1], [654, 318, 2, 2, 0.1],
      [258, 170, 3, 3, 0.3], [702, 170, 4, 3, 0.3],
      [398, 252, 5, 2, 0.2], [562, 252, 6, 2, 0.2],
      [44, 220, 7, 2, 0.24], [916, 220, 8, 2, 0.24],
      [214, 530, 9, 3, 0], [746, 530, 10, 3, 0],
      [604, 150, 12, 2, 0.34], [356, 150, 14, 2, 0.34],
      [150, 404, 15, 2, 0.08], [810, 404, 16, 2, 0.08],
      [64, 84, 17, 3, 0.42], [896, 84, 18, 3, 0.42], [486, 64, 19, 2, 0.4],
    ],
    palms: [[128, 262, 0.22], [832, 262, 0.22], [412, 486, 0.02], [548, 486, 0.02], [258, 420, 0.06], [702, 420, 0.06]],
  },

  tall: {
    board: { w: 372, h: 500, depth: 26 },
    fit: { w: 436, h: 560 },
    boardTop: 14,
    scale: 1.08,
    camera: { pitch: 46, persp: 1300, far: { pitch: 60, zoom: 0.84, yaw: -5, lift: -40 }, near: { zoom: 1.02, lift: -60 } },
    kunri: [186, 396],
    places: {
      mithi: { at: [292, 150] },
      karachi: { at: [80, 150] },
    },
    routes: {
      mithi: route([198, 400], [256, 390], [304, 294], [294, 176]),
      karachi: route([174, 400], [116, 390], [68, 294], [78, 176]),
    },
    troupe: { from: 0.28, to: 0.5, scale: 0.6 },
    terraces: [...hill(186, 58, 86, 32, 2, 1), [blob(80, 140, 70, 22, 5, 0.06), 1], [blob(292, 140, 70, 22, 8, 0.06), 1]],
    gardens: [[186, 470, 46]],
    fields: [[16, 248, 62, 44, 0], [294, 248, 62, 44, 1]],
    ponds: [],
    hamlets: [
      [190, 66, 3, 3, 0.34],
      [46, 466, 11, 2, 0.02],
      [326, 466, 13, 2, 0.02],
    ],
    trees: [
      [128, 318, 1, 2, 0.08], [244, 318, 2, 2, 0.08],
      [186, 214, 5, 2, 0.22],
      [26, 196, 7, 1, 0.2], [346, 196, 8, 1, 0.2],
      [40, 70, 9, 2, 0.36], [332, 70, 10, 2, 0.36],
    ],
    palms: [[120, 452, 0], [252, 452, 0]],
  },
};

/** The point and direction at `t` (0–1) along a cubic Bézier route. */
export function pointOn({ pts }, t) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = pts;
  const u = 1 - t;
  const x = u * u * u * x0 + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3;
  const y = u * u * u * y0 + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3;
  const dx = 3 * u * u * (x1 - x0) + 6 * u * t * (x2 - x1) + 3 * t * t * (x3 - x2);
  return { x, y, dx };
}

/** The point at fraction `f` (0–1) of a route's length, so the processions move along it evenly. */
export function byLength(route) {
  const N = 48;
  const acc = [0];
  let prev = pointOn(route, 0);
  for (let i = 1; i <= N; i += 1) {
    const q = pointOn(route, i / N);
    acc.push(acc[i - 1] + Math.hypot(q.x - prev.x, q.y - prev.y));
    prev = q;
  }
  const total = acc[N];
  return (f) => {
    const want = Math.min(1, Math.max(0, f)) * total;
    let i = 1;
    while (i < N && acc[i] < want) i += 1;
    const t = (i - 1 + (want - acc[i - 1]) / (acc[i] - acc[i - 1] || 1)) / N;
    return pointOn(route, t);
  };
}
