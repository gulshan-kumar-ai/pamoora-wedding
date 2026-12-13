import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import Toran from '../hero/art/Toran';
import { OmMedallion } from '../ui/SacredEmblem';
import { useAmbient } from '../../hooks/useAmbient';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { useLanguage } from '../../i18n';

/* Two pictures of the chowk in public/art/village/ (relative paths, so the card also works from disk) */
const TOP = { webp: 'art/village/om-chowk-top.webp', fallback: 'art/village/om-chowk-top.png', width: 1240, height: 1122 };
const FRONT = { webp: 'art/village/om-chowk.webp', fallback: 'art/village/om-chowk.png', width: 1240, height: 1015 };

/**
 * The 3D chowk (src/village3d/) is built as its own file, art/village/chowk3d.js, and fetched only
 * when the page is near, so three.js stays out of the card itself.
 */
function loadChowk() {
  if (import.meta.env.DEV) return import('../../village3d/chowk3d.js');
  return import(/* @vite-ignore */ new URL('art/village/chowk3d.js', document.baseURI).href);
}

/**
 * Why the chowk can't be drawn in 3D on this device, or '' when it can. The pictures stand in only
 * where 3D can't load or would be far too heavy: the card opened from disk, no WebGL, a single core,
 * under 1 GB of memory. Data Saver is no reason: the 3D file is about 136 KB compressed, and the
 * hosts want every guest to see the chowk fly. Nor are 2 cores: Safari on every iPhone and iPad
 * reports 2, whatever the device has (WebKit caps it there against fingerprinting).
 */
function flyBlocked() {
  if (typeof window === 'undefined') return 'no window';
  if (window.location.protocol === 'file:') return 'the card is opened from a file, not the web';
  const nav = window.navigator;
  if (nav.hardwareConcurrency && nav.hardwareConcurrency < 2) return 'a single processor core';
  if (nav.deviceMemory && nav.deviceMemory < 1) return `only ${nav.deviceMemory} GB of memory`;
  if (typeof window.WebGLRenderingContext === 'undefined') return 'no WebGL in this browser';
  return '';
}

function View({ image, alt, onError, lazy = true, shadow = true, className = '' }) {
  return (
    <picture>
      <source srcSet={image.webp} type="image/webp" />
      <img
        src={image.fallback}
        alt={alt}
        width={image.width}
        height={image.height}
        loading={lazy ? 'lazy' : 'eager'}
        decoding="async"
        draggable="false"
        onError={onError}
        className={`h-auto w-full ${shadow ? 'drop-shadow-[0_18px_28px_rgba(110,50,20,0.28)]' : ''} ${className}`}
      />
    </picture>
  );
}

/**
 * The chowk in 3D, with the page's scroll flying the camera round it. Loads when the page is
 * within two screens, draws only while it is on screen, and reports back (with the reason) if it
 * can't run.
 * `onFoot` hears how far down the screen the chowk's foot comes in the closing view (0…1).
 */
function Chowk3D({ sectionRef, p, phone = false, onReady, onFail, onTurn }) {
  const canvasRef = useRef(null);
  const chowkRef = useRef(null);
  const azRef = useRef(0);
  const dragRef = useRef(null);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    let cancelled = false;
    let resizer;
    let watcher;

    const start = () =>
      loadChowk()
        .then(({ createChowk }) => {
          if (cancelled) return;
          const lite = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;
          const chowk = createChowk(canvas, { lite, phone, onReady, onLost: () => onFail('the 3D was lost (WebGL context lost)') });
          chowkRef.current = chowk;
          chowk.resize();
          chowk.setTarget(p.get());
          chowk.setAzOffset?.(azRef.current);
          chowk.warm?.();
          resizer = new ResizeObserver(() => {
            chowk.resize();
          });
          resizer.observe(canvas);
          watcher = new IntersectionObserver(([e]) => chowk.setVisible(e.isIntersecting), { rootMargin: '10% 0px' });
          watcher.observe(section);
        })
        .catch((e) => {
          if (!cancelled) onFail(`the 3D could not start: ${e?.message || e}`);
        });

    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        start();
      },
      { rootMargin: '250% 0px' },
    );
    near.observe(section);

    return () => {
      cancelled = true;
      near.disconnect();
      resizer?.disconnect();
      watcher?.disconnect();
      chowkRef.current?.dispose();
      chowkRef.current = null;
    };
    // The callbacks are state setters and `p` a motion value: all stable
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useMotionValueEvent(p, 'change', (v) => chowkRef.current?.setTarget(v));

  const onPointerDown = (e) => {
    dragRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY, active: false };
  };
  const onPointerMove = (e) => {
    const d = dragRef.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.active) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        dragRef.current = null; // let vertical page scroll continue natively
        return;
      }
      d.active = true;
      onTurn?.();
    }
    d.x = e.clientX;
    d.y = e.clientY;
    azRef.current += dx * 0.45;
    chowkRef.current?.setAzOffset?.(azRef.current);
  };
  const onPointerUp = () => { dragRef.current = null; };

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ touchAction: 'pan-y' }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing"
    />
  );
}

function GroundShadow() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-[3%] left-1/2 h-[9%] w-[92%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(ellipse,rgba(110,60,20,0.35)_0%,rgba(110,60,20,0)_70%)]"
    />
  );
}

/**
 * Where 3D can't run (opened from disk, no WebGL, or while 3D warms up): the same top-to-bottom
 * descent and orbit told with the two pictures on every screen size. The top picture starts close
 * on the canopy roof, travels down through the arches to the Oms, swings round to the front
 * picture, and gently turns side to side.
 */
function PictureFlight({ p, alt, className = '', children }) {
  const [missing, setMissing] = useState(false);
  const topScale = useTransform(p, [0, 0.2, 0.38], [2.3, 1.6, 1]);
  const topY = useTransform(p, [0, 0.2, 0.38], ['15%', '-24%', '0%']);
  const topTurn = useTransform(p, [0.38, 0.48], [0, 40]);
  const topOut = useTransform(p, [0.41, 0.46], [1, 0]);
  const frontTurn = useTransform(p, [0.38, 0.48, 0.62, 0.76, 0.9], [-40, 0, 18, -18, 0]);
  const frontIn = useTransform(p, [0.41, 0.46], [0, 1]);
  const frontScale = useTransform(p, [0.48, 0.68, 0.9], [1, 1.05, 1]);
  return (
    <div
      className={`absolute inset-0 z-10 flex flex-col items-center justify-center px-4 pb-[max(5.5rem,11svh)] pt-[clamp(70px,10vw,140px)] short:pb-6 short:pt-12 ${className}`}
    >
      <div className="relative w-[min(92vw,calc((100svh-15rem)*1.22),620px)] [perspective:1300px] short:w-[min(54vw,calc((100svh-8rem)*1.22))]">
        <GroundShadow />
        {missing ? (
          <div className="flex aspect-[1240/1015] items-end justify-center pb-[8%]">
            <OmMedallion className="w-1/2" shadow="drop-shadow-[0_8px_24px_rgba(169,50,38,0.3)]" />
          </div>
        ) : (
          <>
            <motion.div
              style={{ rotateY: frontTurn, scale: frontScale, opacity: frontIn, transformOrigin: '50% 100%' }}
              className="will-change-transform"
            >
              <View image={FRONT} alt={alt} shadow={false} onError={() => setMissing(true)} />
            </motion.div>
            <motion.div
              aria-hidden="true"
              style={{ rotateY: topTurn, opacity: topOut, transformOrigin: '50% 100%' }}
              className="absolute inset-x-0 bottom-0 will-change-transform"
            >
              <motion.div style={{ scale: topScale, y: topY, transformOrigin: '47.5% 0%' }} className="will-change-transform">
                <View image={TOP} alt="" shadow={false} />
              </motion.div>
            </motion.div>
          </>
        )}
      </div>
      {children}
    </div>
  );
}

/**
 * The village on the horizon behind the chowk: dunes, flat-roofed houses, a small temple with its flag,
 * neem trees and a palm, in two soft layers of sandstone, as if the chowk stood in Chelhar's square.
 */
function VillageHorizon({ className = '', style }) {
  return (
    <motion.svg
      viewBox="0 0 1440 220"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      style={style}
      className={`pointer-events-none absolute inset-x-0 w-full ${className}`}
    >
      <defs>
        <linearGradient id="vh-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F1C79A" />
          <stop offset="1" stopColor="#EDBC88" />
        </linearGradient>
        <linearGradient id="vh-near" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E7AD76" />
          <stop offset="1" stopColor="#E3A46C" />
        </linearGradient>
      </defs>
      {/* Far: dunes and a row of rooftops */}
      <path
        fill="url(#vh-far)"
        d="M0 170 C120 150 210 158 300 150 S470 132 560 142 S760 150 860 138 S1060 128 1160 140 S1340 152 1440 146 V220 H0 Z"
      />
      <g fill="url(#vh-far)">
        <rect x="90" y="132" width="46" height="30" />
        <rect x="140" y="122" width="34" height="40" />
        <rect x="380" y="118" width="52" height="34" />
        <rect x="436" y="128" width="30" height="24" />
        <rect x="1000" y="116" width="44" height="34" />
        <rect x="1048" y="126" width="56" height="26" />
        <rect x="1290" y="124" width="40" height="30" />
        <circle cx="236" cy="118" r="22" />
        <rect x="233" y="128" width="6" height="30" />
        <circle cx="1210" cy="112" r="26" />
        <rect x="1207" y="124" width="6" height="30" />
      </g>
      {/* Near: houses with parapets and doorways, a temple shikhara with its flag, trees */}
      <path fill="url(#vh-near)" d="M0 196 C180 182 300 190 420 184 S700 176 820 184 S1120 192 1260 182 S1400 186 1440 184 V220 H0 Z" />
      <g fill="url(#vh-near)">
        {/* houses (left) */}
        <path d="M30 196 V150 H34 V146 H96 V150 H100 V196 Z" />
        <path d="M108 196 V160 H112 V156 H160 V160 H164 V196 Z" />
        {/* a neem tree */}
        <circle cx="200" cy="146" r="26" />
        <circle cx="222" cy="156" r="20" />
        <rect x="205" y="160" width="7" height="34" />
        {/* the temple: a stepped shikhara with a kalash and a saffron flag */}
        <path d="M282 196 V150 H292 L300 118 L310 96 L316 84 L322 96 L332 118 L340 150 H350 V196 Z" />
        <rect x="314.5" y="74" width="3" height="12" />
        {/* houses (right) */}
        <path d="M1150 196 V152 H1154 V148 H1220 V152 H1224 V196 Z" />
        <path d="M1232 196 V162 H1236 V158 H1286 V162 H1290 V196 Z" />
        {/* a palm */}
        <path d="M1352 194 C1350 170 1352 150 1358 128 L1362 128 C1358 150 1357 172 1359 194 Z" />
        <path d="M1360 128 C1340 118 1326 120 1314 130 C1330 124 1344 126 1360 130 Z M1360 128 C1380 116 1396 118 1408 128 C1392 122 1376 124 1360 130 Z M1360 127 C1352 110 1340 104 1326 104 C1340 110 1350 118 1358 130 Z M1360 127 C1370 108 1382 102 1396 104 C1382 110 1370 118 1362 130 Z" />
      </g>
      {/* doorways and windows, a shade darker */}
      <g fill="#D9965E" opacity="0.55">
        <path d="M58 196 V178 A7 7 0 0 1 72 178 V196 Z" />
        <rect x="124" y="172" width="10" height="10" rx="2" />
        <path d="M309 196 V180 A7 7 0 0 1 323 180 V196 Z" />
        <path d="M1180 196 V178 A7 7 0 0 1 1194 178 V196 Z" />
        <rect x="1252" y="174" width="10" height="10" rx="2" />
      </g>
      <path d="M317.5 74 L338 80 L317.5 86 Z" fill="#E8763A" opacity="0.85" />
    </motion.svg>
  );
}

/**
 * (kept out of the page) `?chowk` used to render a diagnostic banner here. Guests saw it after
 * clicking a link we had used for testing, so it's no longer rendered. The URL parameter is now
 * stripped by guest.js on the first paint.
 */
function ChowkCheck() { return null; }
// Suppresses the no-unused-vars warning on the former helpers
/* eslint-disable no-unused-vars */
function _deadChowkCheck({ mode, ready, why, reduce, phone }) {
  const [open, setOpen] = useState(true);
  const [gl2] = useState(() => {
    try {
      const gl = document.createElement('canvas').getContext('webgl2');
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
      return !!gl;
    } catch {
      return false;
    }
  });
  if (!open) return null;
  const nav = window.navigator;
  const shown =
    reduce && !phone
      ? 'the still picture'
      : mode !== 'fly'
        ? 'the two pictures, moving with the scroll'
        : ready
          ? '3D, flying with the scroll'
          : '3D, getting ready (it starts as you scroll near the chowk)';
  const lines = [
    `Om Chowk on this device: ${shown}`,
    reduce && phone && 'Note: "Remove animations" is on in your phone\'s settings. The chowk still flies, because its flight is the point of this page. Turn the setting off to soften motion elsewhere on the card too: Settings → Accessibility → Remove animations (Android) or Settings → Accessibility → Motion → Reduce Motion (iPhone).',
    reduce && !phone && 'Why: "Remove animations" (reduce motion) is on in the settings',
    !reduce && why && `Why not 3D: ${why}`,
    `WebGL2 ${gl2 ? 'yes' : 'no'} · cores ${nav.hardwareConcurrency ?? '?'} · memory ${nav.deviceMemory ?? '?'} GB · Data Saver ${nav.connection?.saveData ? 'on' : 'off'}`,
    `Screen ${window.innerWidth}×${window.innerHeight} · ${phone ? 'phone' : 'computer'} layout`,
    '(tap to close)',
  ].filter(Boolean);
  return (
    <button
      type="button"
      role="status"
      onClick={() => setOpen(false)}
      className="absolute inset-x-2 top-[calc(clamp(70px,10vw,140px)+0.5rem)] z-40 rounded-lg bg-black/85 p-3 text-left font-mono text-[11px] leading-snug text-white"
    >
      {lines.map((l) => (
        <span key={l} className="block">
          {l}
        </span>
      ))}
    </button>
  );
}
/* eslint-enable no-unused-vars */

/**
 * Our native village: Om Chowk in Chelhar, Sindh, as one continuous flight round the monument.
 *
 * A tall section with a sticky screen inside; its scroll (`p`, 0…1 while the screen holds) flies
 * the camera: from close above the canopy, down through the arches to the Oms, out to the front,
 * once round the chowk, and back to the front.
 * The chowk is drawn in 3D where the device can (see src/village3d/); elsewhere the two pictures
 * tell the same story. On a desktop with reduced motion on, the front picture stands still.
 * Phones and small windows fly the same way in a shorter run of scroll (300svh), framed for a tall
 * screen, and end on the whole chowk with "Om Chowk, Chelhar: Our native village" rising in under it.
 * Where 3D can't run there, the two pictures make the same journey in the same held screen
 * (PhonePictures). Phones fly the chowk even with "Remove animations" on in the phone's settings:
 * the flight is the point of this page, not a decoration (desktops still respect the setting).
 */
export default function VillageScene({ wedding }) {
  const { village } = wedding;
  const { t } = useLanguage();
  const ref = useRef(null);
  const animate = useAmbient(ref);
  const reduce = useReducedMotion();
  const phone = useMediaQuery('(max-width: 767px), (orientation: landscape) and (max-height: 500px)');
  // Why 3D can't run here ('' if it can), and 'fly' (3D) or 'pictures'
  const [why, setWhy] = useState(flyBlocked);
  const [mode, setMode] = useState(() => (why ? 'pictures' : 'fly'));
  const [ready, setReady] = useState(false);
  // The 3D couldn't start, or dropped out (iOS can drop it when Safari is backgrounded): the pictures
  // take over. On phones they play in the same held screen, so the page keeps its length.
  const onFail = (reason) => {
    setWhy(reason);
    setMode('pictures');
  };
  // Phones: the 3D has faded in over the moving pictures, which can go
  const [handedOver, setHandedOver] = useState(false);
  useEffect(() => {
    if (!ready) return undefined;
    const wait = setTimeout(() => setHandedOver(true), 800);
    return () => clearTimeout(wait);
  }, [ready]);
  const [check] = useState(() => typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('chowk'));

  // Always run the scroll-driven top-to-bottom + orbit flight across phones, tablets, and desktops:
  // the scroll flight is the essence of this section and only moves in direct response to scroll.
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const glowScale = useTransform(p, [0, 0.5, 1], [0.75, 1.1, 1]);
  // Once the camera has pulled out to the whole chowk: the village on the horizon, the rays of light,
  // the title and (in 3D) the hint to turn it
  const endIn = useTransform(p, [0.5, 0.62], [0, 1]);
  const titleY = useTransform(p, [0.5, 0.62], [18, 0]);
  const raysIn = useTransform(p, [0.5, 0.62], [0, 0.55]);
  const [turned, setTurned] = useState(false);

  if (!village) return null;
  const heading = (
    <h2 id="village-heading" className="sr-only">
      {village.title}, {village.place}, {village.region}: {village.eyebrow}
    </h2>
  );
  const toran = (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[clamp(70px,10vw,140px)]" aria-hidden="true">
      <Toran className="h-full w-full" animate={animate} />
    </div>
  );
  const sky = 'bg-[linear-gradient(180deg,#FFF6E8_0%,#FBE3BF_48%,#F2C48F_100%)]';
  // Warm light behind the chowk
  const glow = (
    <motion.div
      aria-hidden="true"
      style={{ scale: glowScale, x: '-50%', y: '-50%' }}
      className="pointer-events-none absolute left-1/2 top-[55%] aspect-square w-[min(130vw,100svh,1000px)] rounded-full bg-[radial-gradient(circle,rgba(255,236,190,0.95)_0%,rgba(255,214,150,0.5)_38%,rgba(255,214,150,0)_68%)]"
    />
  );
  const fly = mode === 'fly';
  const in3D = fly && ready;

  const checkNote = check && <ChowkCheck mode={mode} ready={ready} why={why} reduce={!!reduce} phone={phone} />;

  // Unified sticky flight across phones (300svh), tablets, and desktops (460–540svh):
  // the 3D scene drives the top-to-bottom + 360° orbit camera on scroll, with PictureFlight
  // seamlessly covering warm-up and non-WebGL / file:// fallbacks.
  return (
    <section
      ref={ref}
      id="village"
      className={`relative bg-[#F2C48F] ${phone ? 'h-[220svh]' : fly ? 'h-[340svh] sm:h-[380svh]' : 'h-[220svh] sm:h-[260svh]'}`}
      aria-labelledby="village-heading"
    >
      {heading}
      <div className={`sticky top-0 h-[100svh] w-full overflow-hidden ${sky}`}>
        {/* Golden rays turning slowly behind the chowk */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: raysIn, x: '-50%', y: '-50%' }}
          className="pointer-events-none absolute left-1/2 top-[52%] aspect-square w-[max(150vw,150svh)]"
        >
          <div
            className={`h-full w-full rounded-full bg-[repeating-conic-gradient(from_0deg,rgba(255,232,180,0.55)_0deg_5deg,rgba(255,232,180,0)_5deg_15deg)] [mask-image:radial-gradient(circle,black_8%,transparent_62%)] ${animate && !reduce ? 'amb amb-spin' : ''}`}
            style={{ '--dur': '120s' }}
          />
        </motion.div>
        {/* The village on the horizon, and the sand of the square in front of it */}
        <motion.div aria-hidden="true" style={{ opacity: endIn }} className="pointer-events-none absolute inset-x-0 bottom-0 top-[56%] lg:top-[60%]">
          <div className="absolute inset-0 top-[14%] bg-[linear-gradient(180deg,#EDBB86_0%,#F0C894_40%,#F3D2A4_100%)]" />
          <VillageHorizon className="top-0 h-[16%] min-h-[60px] -translate-y-[62%]" />
        </motion.div>
        {toran}
        {checkNote}
        {glow}
        {fly && (
          <div className={`absolute inset-0 z-10 transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}>
            <Chowk3D sectionRef={ref} p={p} phone={phone} onReady={() => setReady(true)} onFail={onFail} onTurn={() => setTurned(true)} />
          </div>
        )}
        {!(fly && handedOver) && (
          <PictureFlight
            p={p}
            alt={in3D ? '' : village.alt}
            className={`transition-opacity duration-700 ${in3D ? 'pointer-events-none opacity-0' : ''}`}
          />
        )}
        {in3D && <span className="sr-only">{village.alt}</span>}

        {/* The title: above the chowk on phones and tablets, beside it on wider screens */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: endIn, y: titleY }}
          className="pointer-events-none absolute inset-x-0 top-[calc(clamp(70px,10vw,140px)+2.5svh)] z-20 flex flex-col items-center px-6 text-center lg:inset-x-auto lg:start-[clamp(1.5rem,5vw,6rem)] lg:top-1/2 lg:w-[clamp(15rem,24vw,23rem)] lg:-translate-y-1/2 lg:items-start lg:text-start short:hidden [@media(max-height:700px)_and_(orientation:portrait)]:top-[calc(clamp(70px,10vw,140px)-0.5rem)]"
        >
          <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.3em] text-saffron-dark rtl:text-[14px] rtl:tracking-normal sm:text-xs">{village.eyebrow}</p>
          <p className="royal-halo mt-1 font-display text-[clamp(2.3rem,9vw,3.4rem)] font-semibold [@media(max-height:700px)_and_(orientation:portrait)]:text-[2rem] leading-none text-crimson lg:text-[clamp(3rem,4.6vw,4.6rem)]">{village.title}</p>
          <span className="mt-2 flex items-center gap-2">
            <span className="h-px w-8 bg-gradient-to-r from-transparent to-gold lg:hidden" />
            <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
            <span className="h-px w-8 bg-gradient-to-l from-transparent to-gold lg:w-16 lg:bg-gradient-to-r lg:from-gold lg:to-transparent" />
          </span>
          <p className="mt-1.5 font-display text-[1.15rem] italic text-charcoal-soft sm:text-[1.3rem]">
            {village.place} · {village.region}
          </p>
        </motion.div>

        {/* In 3D: a hint that the chowk turns under a finger or the mouse, until the guest has tried it */}
        {in3D && !turned && (
          <motion.div
            aria-hidden="true"
            style={{ opacity: endIn }}
            className="pointer-events-none absolute inset-x-0 bottom-[calc(5.8rem+env(safe-area-inset-bottom))] z-20 flex justify-center short:bottom-4"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/60 bg-ivory/85 px-3.5 py-1.5 font-sans text-[12.5px] font-semibold text-crimson shadow-[0_6px_16px_rgba(110,50,20,0.18)] backdrop-blur-sm">
              <svg viewBox="0 0 24 24" className={`h-4 w-4 ${animate && !reduce ? 'village-nudge' : ''}`} aria-hidden="true">
                <path d="M4 12h16M4 12l3.5-3.5M4 12l3.5 3.5M20 12l-3.5-3.5M20 12l-3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {t('dragToTurn')}
            </span>
          </motion.div>
        )}
      </div>
    </section>
  );
}
