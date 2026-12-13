import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { useElementSize } from '../../hooks/useElementSize';

/* ── Corner ornament ─────────────────────────────────────────────── */
/* Rotated 0°/90°/180°/270° for each corner; `s` = arm length */
function CornerOrnament({ x, y, rotate, s = 46 }) {
  const gold = 'url(#scroll-gilt)';
  const dark = '#6B1010';
  return (
    <g transform={`translate(${x},${y}) rotate(${rotate})`}>
      {/* L-bracket extending along border */}
      <path d={`M${s},0 L0,0 L0,${s}`} stroke={gold} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      {/* Leaf accent along horizontal arm */}
      <ellipse cx={s * 0.38} cy="-3.8" rx="6.5" ry="3.4" fill="#E3C371" fillOpacity="0.7"
               transform={`rotate(-12,${s * 0.38},-3.8)`} />
      {/* Leaf accent along vertical arm */}
      <ellipse cx="-3.8" cy={s * 0.38} rx="3.4" ry="6.5" fill="#E3C371" fillOpacity="0.7"
               transform={`rotate(-12,-3.8,${s * 0.38})`} />
      {/* Central jewel */}
      <circle cx="0" cy="0" r="6.5" fill={gold} />
      <circle cx="0" cy="0" r="3.5" fill={dark} />
      <circle cx="0" cy="0" r="1.4" fill="#F3D98B" />
    </g>
  );
}

/* ── Responsive gold border overlay ─────────────────────────────── */
/* A gilded triple frame (gold leaf that catches the light at its top-left), the corner jewels,
   and a small jewel at the middle of each side. */
function BorderDecoration({ w, h }) {
  // Closer to the edge on phones, to leave the words more room
  const narrow = w < 440;
  const inset = narrow ? 12 : 18;
  const arm = narrow ? 34 : 46;
  if (!w || !h) return null;
  const gold = 'url(#scroll-gilt)';
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox={`0 0 ${w} ${h}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="scroll-gilt" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={w} y2={h}>
          <stop offset="0" stopColor="#FFF1B8" />
          <stop offset="0.28" stopColor="#D9B45A" />
          <stop offset="0.55" stopColor="#9C7425" />
          <stop offset="0.78" stopColor="#E3C371" />
          <stop offset="1" stopColor="#A47B2C" />
        </linearGradient>
      </defs>
      {/* Hairline just inside the edge */}
      <rect x={inset - 7} y={inset - 7} width={w - (inset - 7) * 2} height={h - (inset - 7) * 2}
            fill="none" stroke={gold} strokeWidth="0.7" strokeOpacity="0.7" />
      {/* Main gilt rule */}
      <rect x={inset} y={inset} width={w - inset * 2} height={h - inset * 2}
            fill="none" stroke={gold} strokeWidth="2.6" />
      {/* Inner rule */}
      <rect x={inset + 7} y={inset + 7}
            width={w - (inset + 7) * 2} height={h - (inset + 7) * 2}
            fill="none" stroke={gold} strokeWidth="1" strokeOpacity="0.75" />

      {/* Jewels at the middle of each side */}
      {[[w / 2, inset], [w / 2, h - inset], [inset, h / 2], [w - inset, h / 2]].map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x},${y})`}>
          <path d="M0 -6.5 L6.5 0 L0 6.5 L-6.5 0 Z" fill="#6B1010" stroke={gold} strokeWidth="1.6" />
          <circle r="1.8" fill="#F3D98B" />
        </g>
      ))}

      {/* Corner ornaments */}
      <CornerOrnament x={inset}     y={inset}     rotate={0}   s={arm} />
      <CornerOrnament x={w - inset} y={inset}     rotate={90}  s={arm} />
      <CornerOrnament x={w - inset} y={h - inset} rotate={180} s={arm} />
      <CornerOrnament x={inset}     y={h - inset} rotate={270} s={arm} />
    </svg>
  );
}

/* A faint gold damask (a four-petal flower on a diamond lattice), tiled over the crimson */
const DAMASK = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">' +
    '<g fill="none" stroke="#F3D98B" stroke-opacity="0.07" stroke-width="1">' +
    '<path d="M32 0 L64 32 L32 64 L0 32 Z"/>' +
    '<path d="M32 22 C36 27 36 37 32 42 C28 37 28 27 32 22 Z M22 32 C27 28 37 28 42 32 C37 36 27 36 22 32 Z"/>' +
    '</g><circle cx="32" cy="32" r="1.6" fill="#F3D98B" fill-opacity="0.1"/>' +
    '</svg>',
)}")`;

/* ── Tassel ──────────────────────────────────────────────────────── */
function Tassel() {
  return (
    <div className="absolute z-30 flex flex-col items-center" style={{ left: '-0.5rem', top: '100%' }}>
      {/* Gold bead / knot */}
      <div className="h-3 w-3 rounded-full"
           style={{ background: 'radial-gradient(circle at 35% 35%, #FFF5A0, #C9960E 60%, #7A5C12)' }} />
      {/* Thin cord */}
      <div className="w-[2.5px] h-5"
           style={{ background: 'linear-gradient(to bottom, #D4AF37, #A93226)' }} />
      {/* Teardrop head */}
      <div className="h-7 w-5 rounded-b-full"
           style={{ background: 'linear-gradient(160deg, #C0392B 0%, #7B1818 100%)',
                    boxShadow: 'inset 1px 1px 4px rgba(255,255,255,0.15)' }} />
      {/* Fringe threads */}
      <div className="flex gap-[1.5px] mt-[1px]">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i}
               className="h-9 w-[2px] rounded-b-full"
               style={{
                 background: 'linear-gradient(to bottom, #B03020, #7B1818)',
                 transformOrigin: 'top center',
                 transform: `rotate(${(i - 3.5) * 4}deg)`,
               }} />
        ))}
      </div>
    </div>
  );
}

/* ── Top rod ─────────────────────────────────────────────────────── */
function TopRod() {
  /* Cap scales with viewport so it looks proportional on any phone */
  const capSize = 'clamp(28px, 9vw, 44px)';
  const rodHeight = 'clamp(14px, 3.5vw, 20px)';
  const capStyle = {
    width: capSize, height: capSize,
    borderRadius: '50%',
    background: 'radial-gradient(circle at 32% 32%, #FFF5A0, #C9960E 52%, #6B4D00 88%)',
    boxShadow: '2px 3px 10px rgba(0,0,0,0.55), inset -1px -1px 4px rgba(0,0,0,0.25)',
    flexShrink: 0,
  };
  return (
    <div className="relative flex items-center" style={{ height: capSize, marginLeft: '6px', marginRight: '6px' }}>
      {/* Left cap (tassel attaches here) */}
      <div className="relative z-20" style={capStyle}>
        <Tassel />
      </div>

      {/* Rod body */}
      <div className="flex-1" style={{
        height: rodHeight,
        background: 'linear-gradient(to bottom, #FFF5A0 0%, #D4AF37 22%, #8B6914 52%, #D4AF37 80%, #FDF5B0 100%)',
        boxShadow: '0 2px 10px rgba(0,0,0,0.45), inset 0 1px 3px rgba(255,255,255,0.3)',
      }} />

      {/* Right cap */}
      <div className="relative z-20" style={capStyle} />
    </div>
  );
}

/**
 * Royal red scroll banner — a hanging scroll with a golden cylindrical rod,
 * decorative gold border with corner ornaments, a tassel and a crimson fabric body.
 * Replaces the ivory ScallopedFrame for the invitation card.
 */
export default function ScrollBanner({ children, contentClassName = '', sheenStyle }) {
  const bodyRef = useRef(null);
  const { width: w, height: h } = useElementSize(bodyRef);
  const inView = useInView(bodyRef, { once: true, margin: '220px 0px', amount: 0 });

  return (
    <div
      className="relative mx-auto w-full max-w-[min(520px,calc(100vw-24px))] lg:max-w-[min(620px,calc(100vw-24px))] xl:max-w-[min(680px,calc(100vw-24px))] short:max-w-[min(820px,calc(100vw-24px))]"
    >
      {/* Rod fades + drops in just before the scroll unfurls */}
      <motion.div
        initial={{ y: -8 }}
        whileInView={{ y: 0 }}
        viewport={{ once: true, amount: 0.1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        <TopRod />
      </motion.div>

      {/* Scroll body — clips open from top to bottom, like a scroll unfurling */}
      <motion.div
        ref={bodyRef}
        className="relative overflow-hidden"
        initial={{ clipPath: 'inset(0 0 18% 0)' }}
        animate={{ clipPath: inView ? 'inset(0 0 0% 0)' : 'inset(0 0 18% 0)' }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        style={{
          marginTop: '-2px',
          // Crimson silk: a faint gold damask over a deep red that glows at the top and darkens to
          // the edges, with a soft diagonal sheen
          background: `${DAMASK}, linear-gradient(115deg, rgba(255,255,255,0) 30%, rgba(255,225,190,0.07) 46%, rgba(255,255,255,0) 60%), radial-gradient(ellipse at 50% 16%, #C8323A 0%, #9A1B22 42%, #6A0E14 78%, #4A080D 100%)`,
          backgroundSize: '64px 64px, 100% 100%, 100% 100%',
          boxShadow: '0 34px 80px rgba(40,4,4,0.55), 0 10px 24px rgba(40,4,4,0.35), 0 0 0 1px rgba(227,195,113,0.55), inset 0 0 90px rgba(0,0,0,0.42)',
        }}
      >
        {/* Subtle dynamic gold sheen reacting to 3D tilt */}
        {sheenStyle && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10"
            style={sheenStyle}
          />
        )}
        {/* Rolled-up shadow at top — suggests the scroll comes from under the rod */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-6 z-10"
             style={{ background: 'linear-gradient(to bottom, rgba(0,0,0,0.35), transparent)' }} />

        {/* Gold ornamental border + corner decorations */}
        <BorderDecoration w={w} h={h} />

        {/* Content */}
        <div className={`relative z-20 ${contentClassName}`}>
          {children}
        </div>
      </motion.div>
    </div>
  );
}
