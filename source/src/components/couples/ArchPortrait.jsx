import { useId } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { mehrabPath } from '../layout/mehrab';
import { useMediaQuery } from '../../hooks/useMediaQuery';

/*
 * A portrait in an antique-gold mehrab, like the frames of a royal wedding album. The frame is three
 * layers a little apart in depth: the velvet field at the back, the gold monogram (or the photo)
 * in front of it, and the gilded arch on top, so the picture sits recessed inside its frame. As the
 * album page opens the layers settle into place one after another, and under a mouse the frame
 * leans a few degrees towards the pointer. Until a photo is added, the field carries the person's
 * initial in gold script inside a wreath of leaves.
 */

const VB = '0 0 240 320';
const OPTS = { spring: 0.42, lobes: 3, depth: 0.6 };
const OUTER = mehrabPath(216, 286, { ...OPTS, x: 12, y: 26 }); // the frame's outer edge
const MID = mehrabPath(203, 273, { ...OPTS, x: 18.5, y: 32.5 }); // the middle of the gold ring
const INNER = mehrabPath(190, 260, { ...OPTS, x: 25, y: 39 }); // the opening
const RULE = mehrabPath(180, 250, { ...OPTS, x: 30, y: 44 }); // a fine gold rule inside the opening

// The velvet behind each portrait: burgundy for the groom, the traditional red for the bride
const FIELDS = {
  groom: ['#8A3436', '#571A1C', '#34100F'],
  bride: ['#A9493B', '#8E3025', '#561817'],
};

const r2 = (n) => Math.round(n * 100) / 100;

/** One branch of the wreath: leaves alternating along an arc from `from`° to `to`° (0° = right, 90° = down). */
function branch(cx, cy, rad, from, to, step) {
  const leaves = [];
  const dir = Math.sign(to - from);
  for (let a = from, i = 0; dir > 0 ? a <= to : a >= to; a += step * dir, i += 1) {
    const t = (a * Math.PI) / 180;
    const x = cx + rad * Math.cos(t);
    const y = cy + rad * Math.sin(t);
    // a leaf points along the stem, tilted out of it, alternately inwards and outwards
    const along = a + 90 * dir;
    const tilt = along + (i % 2 ? 38 : -38) * dir;
    leaves.push({ x: r2(x), y: r2(y), rot: r2(tilt), small: i % 3 === 2 });
  }
  const p = (a) => `${r2(cx + rad * Math.cos((a * Math.PI) / 180))} ${r2(cy + rad * Math.sin((a * Math.PI) / 180))}`;
  const stem = `M${p(from)} A${rad} ${rad} 0 0 ${dir > 0 ? 1 : 0} ${p(to)}`;
  return { leaves, stem, end: p(to) };
}

const WREATH_C = [120, 186];
const WREATH_R = 64;
const LEFT = branch(...WREATH_C, WREATH_R, 98, 252, 15);
const RIGHT = branch(...WREATH_C, WREATH_R, 82, -72, 15);
const LEAF = 'M0 0 C3.2 -3.4 9 -3.6 12.5 0 C9 3.6 3.2 3.4 0 0 Z';

function Wreath({ gold }) {
  return (
    <g>
      {[LEFT, RIGHT].map((b, k) => (
        <g key={k}>
          <path d={b.stem} fill="none" stroke={gold} strokeWidth="1.1" strokeLinecap="round" />
          {b.leaves.map((l, i) => (
            <path key={i} d={LEAF} fill={gold} transform={`translate(${l.x} ${l.y}) rotate(${l.rot}) scale(${l.small ? 0.72 : 1})`} />
          ))}
        </g>
      ))}
      {/* buds where the branches end, and a small lotus where they meet below */}
      {[LEFT.end, RIGHT.end].map((e, i) => {
        const [x, y] = e.split(' ');
        return <circle key={i} cx={x} cy={y} r="2.6" fill={gold} />;
      })}
      <g transform={`translate(${WREATH_C[0]} ${WREATH_C[1] + WREATH_R + 2})`} fill={gold}>
        <path d="M0 -9 C4 -5 4 1 0 4 C-4 1 -4 -5 0 -9 Z" />
        <path d="M0 4 C-5 3 -10 -1 -11 -6 C-6 -5 -2 -1 0 4 Z" />
        <path d="M0 4 C5 3 10 -1 11 -6 C6 -5 2 -1 0 4 Z" />
      </g>
    </g>
  );
}

/** The gilded arch: a bevelled gold ring with a row of pearls, a lotus-bud finial, jewels and a plinth. */
function Frame({ uid, glint }) {
  return (
    <svg viewBox={VB} className="absolute inset-0 h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7A5A22" />
          <stop offset="0.18" stopColor="#C9A65E" />
          <stop offset="0.34" stopColor="#F4E5B4" />
          <stop offset="0.5" stopColor="#B89552" />
          <stop offset="0.7" stopColor="#86672A" />
          <stop offset="0.86" stopColor="#D8BD7C" />
          <stop offset="1" stopColor="#8A6A2A" />
        </linearGradient>
        <filter id={`${uid}-soft`} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="1.8" />
        </filter>
        <linearGradient id={`${uid}-bud`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F4E5B4" />
          <stop offset="0.55" stopColor="#B89552" />
          <stop offset="1" stopColor="#7A5A22" />
        </linearGradient>
      </defs>

      {/* the gold ring, its dark outer and inner edges, and a fine light line inside */}
      <path d={`${OUTER} ${INNER}`} fill={`url(#${uid}-gold)`} fillRule="evenodd" />
      <path d={OUTER} fill="none" stroke="#5A3F14" strokeWidth="1" />
      <path d={INNER} fill="none" stroke="#5A3F14" strokeWidth="1.2" />
      <path d={INNER} fill="none" stroke="#FFF3C4" strokeOpacity="0.55" strokeWidth="0.6" transform="translate(0 0.9)" />
      {/* a row of pearls round the middle of the ring */}
      <path d={MID} fill="none" stroke="#FFF4D2" strokeOpacity="0.85" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="0 7.2" />

      {/* light running once round the gold as the portrait settles (none with reduced motion) */}
      {glint && (
        <path
          d={MID}
          pathLength="1000"
          className="pf-glint"
          fill="none"
          stroke="#FFF3CF"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray="60 1000"
          filter={`url(#${uid}-soft)`}
        />
      )}

      {/* jewels where the arch springs from its sides */}
      {[12, 228].map((x) => (
        <g key={x} transform={`translate(${x} 146)`}>
          <circle r="6.2" fill={`url(#${uid}-gold)`} stroke="#5A3F14" strokeWidth="0.8" />
          <circle r="2.6" fill="#8E3025" />
          <circle r="0.9" cx="-0.8" cy="-0.9" fill="#FFE9D6" fillOpacity="0.8" />
        </g>
      ))}

      {/* the lotus-bud finial over the apex */}
      <g transform="translate(120 27)">
        <path d="M0 -24 C7 -17 8 -8 0 0 C-8 -8 -7 -17 0 -24 Z" fill={`url(#${uid}-bud)`} stroke="#5A3F14" strokeWidth="0.8" />
        <path d="M0 0 C-7 -1 -14 -6 -16 -13 C-9 -12 -3 -7 0 0 Z" fill={`url(#${uid}-bud)`} stroke="#5A3F14" strokeWidth="0.7" />
        <path d="M0 0 C7 -1 14 -6 16 -13 C9 -12 3 -7 0 0 Z" fill={`url(#${uid}-bud)`} stroke="#5A3F14" strokeWidth="0.7" />
        <circle cy="-11" r="2.2" fill="#8E3025" />
        <circle cy="-29" r="1.8" fill="#B89552" />
      </g>

      {/* the plinth the frame stands on */}
      <path d="M4 309 H236 L232 316 H8 Z" fill={`url(#${uid}-gold)`} stroke="#5A3F14" strokeWidth="0.8" />
      <path d="M114 312.5 L120 307.5 L126 312.5 L120 317.5 Z" fill="#8E3025" stroke="#5A3F14" strokeWidth="0.6" />
    </svg>
  );
}

/** The velvet field behind the portrait, with a faint gold jaali. */
function Field({ uid, tone }) {
  const [c0, c1, c2] = FIELDS[tone];
  return (
    <svg viewBox={VB} className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id={`${uid}-field`} cx="0.5" cy="0.42" r="0.72">
          <stop offset="0" stopColor={c0} />
          <stop offset="0.55" stopColor={c1} />
          <stop offset="1" stopColor={c2} />
        </radialGradient>
        <pattern id={`${uid}-jaali`} width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M8 2 L14 8 L8 14 L2 8 Z" fill="none" stroke="#D9BE7E" strokeOpacity="0.16" strokeWidth="0.7" />
          <circle cx="0" cy="0" r="0.9" fill="#D9BE7E" fillOpacity="0.22" />
          <circle cx="16" cy="16" r="0.9" fill="#D9BE7E" fillOpacity="0.22" />
        </pattern>
      </defs>
      {/* drawn out to the middle of the ring, so no edge shows as the layers part in depth */}
      <path d={MID} fill={`url(#${uid}-field)`} />
      <path d={MID} fill={`url(#${uid}-jaali)`} />
      <path d={RULE} fill="none" stroke="#C9A24B" strokeOpacity="0.55" strokeWidth="0.8" />
      <path d={RULE} fill="none" stroke="#C9A24B" strokeOpacity="0.35" strokeWidth="0.6" strokeDasharray="1.5 3.5" transform="translate(120 172) scale(0.955) translate(-120 -172)" />
    </svg>
  );
}

/** The person's initial in gold script inside the wreath, with a small ornament above. */
function Monogram({ uid, letter }) {
  return (
    <svg viewBox={VB} className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <linearGradient id={`${uid}-mono`} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#FBF0CC" />
          <stop offset="0.45" stopColor="#D9B868" />
          <stop offset="1" stopColor="#9C7A2E" />
        </linearGradient>
      </defs>
      <Wreath gold="#C9A24B" />
      {/* a small hanging ornament in the crown of the arch */}
      <g fill="#C9A24B">
        <path d="M120 92 L124 98 L120 104 L116 98 Z" />
        <circle cx="120" cy="86" r="1.4" />
        <circle cx="110" cy="99" r="1.2" />
        <circle cx="130" cy="99" r="1.2" />
      </g>
      <text
        x="120"
        y="214"
        textAnchor="middle"
        fontFamily="'Great Vibes', cursive"
        fontSize="104"
        fill={`url(#${uid}-mono)`}
        stroke="#5A3F14"
        strokeOpacity="0.35"
        strokeWidth="0.6"
      >
        {letter}
      </text>
    </svg>
  );
}

/** A supplied photo, clipped to the opening of the arch (it replaces the monogram). */
function Photo({ uid, src }) {
  return (
    <svg viewBox={VB} className="absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <clipPath id={`${uid}-clip`}>
          <path d={MID} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${uid}-clip)`}>
        <image href={src} x="18" y="32" width="204" height="274" preserveAspectRatio="xMidYMid slice" />
      </g>
    </svg>
  );
}

// How the three layers arrive as the page opens: the field from deep behind, the monogram after it,
// the gold arch last, tipping up from a slight lean. Transforms only, so a picture that is never
// animated (no motion, or no script) simply stands in place.
const layer = (z, extra = {}) => ({
  hidden: { z: z - 70, y: 10, scale: 0.94, ...extra },
  shown: { z, y: 0, scale: 1, rotateX: 0, transition: { duration: 1.05, ease: [0.22, 1, 0.36, 1] } },
});
const L_FIELD = layer(-18);
const L_MONO = layer(-7, { y: 16 });
const L_FRAME = layer(0, { rotateX: 12 });

const Caption = ({ title, name, role }) => (
  <figcaption className="album-caption mt-3 text-center sm:mt-4">
    {title && (
      <span dir="ltr" className="flex items-center justify-center gap-2 font-caps text-[13px] font-semibold tracking-[0.18em] text-royal-gold-deep sm:text-sm">
        <span className="h-px w-4 bg-gradient-to-r from-transparent to-royal-gold sm:w-6" aria-hidden="true" />
        {title}
        <span className="h-px w-4 bg-gradient-to-l from-transparent to-royal-gold sm:w-6" aria-hidden="true" />
      </span>
    )}
    <span dir="ltr" className="mt-1 block text-balance font-display text-[clamp(1.12rem,4.4vw,1.75rem)] font-semibold leading-tight text-royal-burgundy lg:text-[clamp(1.25rem,1.85vw,1.75rem)]">
      {name}
    </span>
    <span className="album-label mt-1.5 block font-sans text-[11px] font-semibold uppercase tracking-[0.24em] text-royal-gold-deep sm:text-[12px]">{role}</span>
  </figcaption>
);

/**
 * One person's portrait: the frame, then their title, full name and role.
 *   tone   'groom' or 'bride' (the colour of the velvet)
 *   shown  whether the page it is on is open (the layers settle in as it opens)
 */
export default function ArchPortrait({ name, title, role, photo, alt, initial, tone = 'groom', shown = true, className = '' }) {
  const uid = `pf-${useId().replace(/:/g, '')}`;
  const reduce = useReducedMotion();
  const mouse = useMediaQuery('(hover: hover) and (pointer: fine)');
  const tiltable = mouse && !reduce;

  // Under a mouse the frame leans towards the pointer; the layers' depth gives it parallax
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [7, -7]), { stiffness: 200, damping: 24 });
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-8, 8]), { stiffness: 200, damping: 24 });
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    px.set(Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5)));
    py.set(Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5)));
  };
  const onLeave = () => {
    px.set(0);
    py.set(0);
  };

  const letter = initial?.trim()[0]?.toUpperCase();
  const state = shown ? 'shown' : 'hidden';

  return (
    <figure className={`flex flex-col items-center ${className}`}>
      <div className="album-frame relative" style={{ perspective: '900px' }}>
        <motion.div
          className="relative aspect-[240/320] w-full"
          style={{ transformStyle: 'preserve-3d', rotateX: tiltable ? rotateX : 0, rotateY: tiltable ? rotateY : 0 }}
          onPointerMove={tiltable ? onMove : undefined}
          onPointerLeave={tiltable ? onLeave : undefined}
          role={photo ? 'img' : undefined}
          aria-label={photo ? alt : undefined}
        >
          <motion.div className="absolute inset-0" variants={L_FIELD} initial={false} animate={state}>
            <Field uid={uid} tone={tone} />
          </motion.div>
          <motion.div className="absolute inset-0" variants={L_MONO} initial={false} animate={state}>
            {photo ? <Photo uid={uid} src={photo} /> : letter && <Monogram uid={uid} letter={letter} />}
          </motion.div>
          <motion.div className="pf-frame absolute inset-0" variants={L_FRAME} initial={false} animate={state}>
            <Frame uid={uid} glint={!reduce && shown} />
          </motion.div>
        </motion.div>
      </div>
      <Caption title={title} name={name} role={role} />
    </figure>
  );
}
