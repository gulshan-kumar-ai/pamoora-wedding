import { useLayoutEffect } from 'react';
import { byLength } from './layout';

/**
 * The journey's choreography, tied to the page's own scroll: nothing is pinned and nothing is
 * taken over, so scrolling back plays it backwards. As the section comes up the screen:
 *
 *   1  the section above recedes into shade, the heading rises
 *   2  the landscape emerges: terraces rise, pieces grow from the centre outwards
 *   3  the camera moves in, high and close, towards Kunri
 *   4  Kunri's marker rises
 *   5  the route to the first bride's town draws
 *   6  the route to the second bride's town draws
 *   7  the two processions set out
 *   8  the names and dates appear
 *   9  the camera settles back into the overview
 *
 * The heading's entrance (1) follows the section's top coming up the screen. The landscape's
 * progress (2–9) runs from the moment the top 40% of the diorama is in view (0) until its centre
 * reaches 55% of the screen's height (1): about half a screen of scrolling. Both are eased towards
 * the scroll position frame by frame, so a fast flick still reads as a camera move.
 *
 * Cost: the camera is one transform on the rig (its height and angle tilt the whole diorama as one
 * piece, so the standing pieces never need turning again) and one on the board (the slow orbit).
 * Each other piece is written only while its own phase changes, and only if its value changed:
 * no CSS variable is changed above the scene, so the browser never restyles the whole landscape.
 * On desktop the pointer tilts the camera a few degrees. With reduced motion the finished overview
 * is shown at once and nothing moves.
 */

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const easeOut = (t) => 1 - (1 - t) ** 3;
const KEYS = ['mithi', 'karachi'];

export function useJourney({ sectionRef, rootRef, rigRef, L, reduce }) {
  useLayoutEffect(() => {
    const section = sectionRef.current;
    const root = rootRef.current;
    const rig = rigRef.current;
    if (!section || !root || !rig) return undefined;

    const { camera: cam, troupe } = L;
    const P = cam.pitch;
    const TZ = 9; // px per terrace level (matches --tz)
    const all = (sel) => [...root.querySelectorAll(sel)];
    const one = (sel) => root.querySelector(sel);
    const lvl = (el) => Number(el.dataset.lvl) || 0;

    const parts = {
      fit: one('.dio-fit'),
      board: one('.dio-board'),
      head: section.querySelector('.baraat-head'),
      veil: section.querySelector('.baraat-veil'),
      grows: all('.dio-grow').map((el) => ({ el, d: Number(el.dataset.d) || 0 })),
      lifted: all('.dio-up[data-lvl]').filter((el) => lvl(el) > 0).map((el) => ({ el, lvl: lvl(el) })),
      terraces: all('.dio-terrace').map((el) => ({ el, lvl: lvl(el) })),
      pools: Object.fromEntries(all('[data-pool]').map((el) => [el.dataset.pool, { el, lvl: lvl(el) }])),
      kunri: one('.dio-kunri'),
      plaques: Object.fromEntries(all('.dio-plaque').map((el) => [el.dataset.place, el])),
      routes: KEYS.map((key) => {
        const g = one(`[data-route="${key}"]`);
        return {
          key,
          at: byLength(L.routes[key]),
          group: g,
          draws: g ? [...g.querySelectorAll('[data-draw]')] : [],
          marks: g?.querySelector('[data-marks]'),
          tip: g?.parentElement.querySelector('[data-tip]'),
          walk: one(`[data-walk="${key}"]`),
          troupe: one(`[data-troupe="${key}"]`),
          shadow: one(`[data-walk-shadow="${key}"]`),
        };
      }),
    };

    // every write goes through here: nothing is touched unless its value changed
    const seen = new Map();
    const put = (el, prop, value) => {
      if (!el) return;
      let memo = seen.get(el);
      if (!memo) seen.set(el, (memo = {}));
      if (memo[prop] === value) return;
      memo[prop] = value;
      if (prop.startsWith('@')) el.setAttribute(prop.slice(1), value);
      else el.style[prop] = value;
    };
    const n = (v, d = 3) => v.toFixed(d);

    /* ---- fitting the board to the stage ---- */
    let ps = 1;
    const fit = () => {
      const w = root.clientWidth;
      const h = root.clientHeight;
      if (!w || !h) return;
      const f = Math.min(w / L.fit.w, h / L.fit.h);
      // plaques never shrink below ~90% of their drawn size, so names and dates stay readable
      ps = Math.max(1, 0.9 / f);
      root.style.setProperty('--fit', f.toFixed(4));
      root.style.setProperty('--ps', ps.toFixed(3));
      Object.values(parts.plaques).forEach((el) => seen.get(el) && delete seen.get(el).transform);
    };

    /* ---- one frame of the journey ---- */
    const plaque = (el, show) => {
      put(el, 'opacity', n(show));
      put(el, 'transform', `translate(-50%, ${n((1 - show) * 14, 1)}px) scale(${n(ps)})`);
    };
    const apply = (p, rise, tx, ty) => {
      const seg = (a, b) => clamp01((p - a) / (b - a));

      // 1 · heading and the shade over the section above
      put(parts.head, 'opacity', n(0.12 + 0.88 * rise));
      put(parts.head, 'transform', `translateY(${n((1 - rise) * 28, 1)}px)`);
      put(parts.veil, 'opacity', n(rise * 0.6));

      // 3, 9 · camera: in close and high towards Kunri, then back to the overview
      const camIn = easeInOut(seg(0, 0.34));
      const camOut = easeInOut(seg(0.44, 1));
      const land = seg(0, 0.28);
      const height = lerp(cam.far.pitch - P, 0, easeInOut(seg(0, 0.9)));
      const zoom = lerp(lerp(cam.far.zoom, cam.near.zoom, camIn), 1, camOut);
      const lift = lerp(lerp(cam.far.lift, cam.near.lift, camIn), 0, camOut) + (1 - easeOut(land)) * 30;
      const yaw = lerp(cam.far.yaw, 0, easeInOut(seg(0, 0.95)));
      const z = n(zoom, 4);
      put(rig, 'transform', `translate3d(0,${n(lift, 1)}px,0) scale3d(${z},${z},${z}) rotateX(${n(height - ty * 3, 2)}deg) rotateY(${n(tx * 5, 2)}deg)`);
      put(parts.board, 'transform', `rotateX(${P}deg) rotateZ(${n(yaw, 2)}deg)`);

      // 2 · the land rises and its pieces grow, from the centre outwards
      put(parts.fit, 'opacity', n(Math.min(1, land * 2)));
      parts.terraces.forEach(({ el, lvl: l }) => put(el, 'transform', `translateZ(${n(l * TZ * land, 2)}px)`));
      parts.lifted.forEach(({ el, lvl: l }) => put(el, 'transform', `translateZ(${n(l * TZ * land, 2)}px) rotateX(${-P}deg)`));
      Object.values(parts.pools).forEach(({ el, lvl: l }) => put(el, 'transform', `translateZ(${n(l * TZ * land + 0.8, 2)}px)`));
      parts.grows.forEach(({ el, d }) => {
        const g = clamp01(land * 1.7 - d * 0.7);
        put(el, 'opacity', n(g));
        put(el, 'transform', `scale(${n(0.3 + 0.7 * g)})`);
      });

      // 4 · Kunri
      const k = easeOut(seg(0.2, 0.36));
      put(parts.kunri, 'opacity', n(k));
      put(parts.kunri, 'transform', `translateY(${n((1 - k) * 16, 1)}px) scale(${n(0.35 + 0.65 * k)})`);
      put(parts.pools.kunri?.el, 'opacity', n(k));
      plaque(parts.plaques.kunri, k);

      // 5, 6 · the routes draw; 7 · the processions set out; 8 · names and dates
      const show = easeOut(seg(0.56, 0.74));
      const walk = easeOut(seg(0.56, 1));
      const labels = easeOut(seg(0.64, 0.84));
      parts.routes.forEach((r, i) => {
        const drawn = i === 0 ? easeInOut(seg(0.32, 0.54)) : easeInOut(seg(0.42, 0.64));
        put(r.group, 'visibility', drawn > 0.002 ? 'visible' : 'hidden');
        r.draws.forEach((el) => put(el, '@stroke-dashoffset', n(1 - drawn, 4)));
        put(r.marks, 'opacity', n(clamp01((drawn - 0.8) / 0.2)));
        if (r.tip) {
          const pt = r.at(drawn);
          put(r.tip, '@cx', n(pt.x, 1));
          put(r.tip, '@cy', n(pt.y, 1));
          put(r.tip, '@opacity', n(Math.min(1, Math.min(drawn, 1 - drawn) * 8), 2));
        }
        put(parts.pools[r.key]?.el, 'opacity', n(drawn));

        const at = r.at(lerp(troupe.from, troupe.to, walk));
        const x = n(at.x, 1);
        const y = n(at.y, 1);
        put(r.walk, 'transform', `translate3d(${x}px,${y}px,0) rotateX(${-P}deg)`);
        put(r.shadow, 'transform', `translate3d(${x}px,${y}px,1px)`);
        put(r.shadow, 'opacity', n(show));
        put(r.troupe, 'opacity', n(show));
        put(r.troupe, 'transform', `translateY(${n((1 - show) * 10, 1)}px)`);
        plaque(parts.plaques[r.key], labels);
      });
    };

    /* ---- where the scroll says the journey should be ---- */
    let centre = 0; // the diorama's centre below the section's top
    let height = 0; // the diorama's height
    const measure = () => {
      const sr = section.getBoundingClientRect();
      const rr = root.getBoundingClientRect();
      centre = rr.top - sr.top + rr.height / 2;
      height = rr.height;
    };
    // [heading's entrance, landscape's progress] for the current scroll position
    const target = () => {
      const vh = window.innerHeight || 800;
      const top = section.getBoundingClientRect().top;
      const start = vh + height * 0.1;
      const end = vh * 0.55;
      return [clamp01((vh - top) / (vh * 0.4)), clamp01((start - (top + centre)) / (start - end))];
    };

    let rise = 1;
    let p = 1;
    let trise = 1;
    let tp = 1;
    let tx = 0;
    let ty = 0;
    let ttx = 0;
    let tty = 0;
    let raf = 0;
    let last = 0;

    const tick = (now) => {
      raf = 0;
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
      last = now;
      const k = 1 - Math.exp(-dt / 0.16);
      const kt = 1 - Math.exp(-dt / 0.28);
      p += (tp - p) * k;
      rise += (trise - rise) * k;
      tx += (ttx - tx) * kt;
      ty += (tty - ty) * kt;
      const moving =
        Math.abs(tp - p) > 0.0004 || Math.abs(trise - rise) > 0.001 || Math.abs(ttx - tx) > 0.002 || Math.abs(tty - ty) > 0.002;
      if (!moving) {
        p = tp;
        rise = trise;
        tx = ttx;
        ty = tty;
      }
      apply(p, rise, tx, ty);
      if (moving) raf = requestAnimationFrame(tick);
    };
    function kick() {
      if (raf || reduce) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }

    fit();
    measure();
    const ro = new ResizeObserver(() => {
      fit();
      measure();
      if (reduce) apply(1, 1, 0, 0);
      else kick();
    });
    ro.observe(root);

    if (reduce) {
      apply(1, 1, 0, 0);
      return () => ro.disconnect();
    }

    [trise, tp] = target();
    rise = trise;
    p = tp;
    apply(p, rise, 0, 0);

    const onScroll = () => {
      [trise, tp] = target();
      kick();
    };
    const onResize = () => {
      measure();
      onScroll();
    };

    // the camera follows the pointer on desktops (a mouse or trackpad), never on touch
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = root.getBoundingClientRect();
      ttx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      tty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      kick();
    };
    const onLeave = () => {
      ttx = 0;
      tty = 0;
      kick();
    };

    // only listen while the section is near the screen
    let listening = false;
    const listen = (on) => {
      if (on === listening) return;
      listening = on;
      const m = on ? 'addEventListener' : 'removeEventListener';
      window[m]('scroll', onScroll, { passive: true });
      window[m]('resize', onResize, { passive: true });
      if (fine) {
        root[m]('pointermove', onMove, { passive: true });
        root[m]('pointerleave', onLeave, { passive: true });
      }
      if (on) onScroll();
    };
    const io = new IntersectionObserver(([e]) => listen(e.isIntersecting), { rootMargin: '60% 0px' });
    io.observe(section);

    return () => {
      io.disconnect();
      ro.disconnect();
      listen(false);
      cancelAnimationFrame(raf);
    };
  }, [sectionRef, rootRef, rigRef, L, reduce]);
}
