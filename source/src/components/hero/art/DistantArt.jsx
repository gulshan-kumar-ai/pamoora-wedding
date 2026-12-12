import ArtBoard from '../../layout/ArtBoard';

function Palm({ x, h, lean = 0, scale = 1 }) {
  const topX = x + lean;
  const topY = 700 - h;
  const fronds = [-150, -120, -90, -60, -30, -170, -10].map((deg, i) => {
    const r = (deg * Math.PI) / 180;
    const len = (52 + (i % 3) * 8) * scale;
    const ex = topX + Math.cos(r) * len;
    const ey = topY + Math.sin(r) * len * 0.5 + len * 0.45;
    const cx = topX + Math.cos(r) * len * 0.55;
    const cy = topY + Math.sin(r) * len * 0.75;
    return `M${topX} ${topY} Q${cx} ${cy} ${ex} ${ey}`;
  });
  const trunk = `M${x} 700 Q${x + lean * 0.2} ${700 - h * 0.6} ${topX} ${topY}`;
  return (
    <g fill="none" strokeLinecap="round">
      {/* Out of focus: a wide faint stroke under a fine one reads as a soft edge, without a blur
          filter (which would be worked out again on every frame of the zoom) */}
      <g stroke="currentColor" strokeOpacity="0.35">
        <path d={trunk} strokeWidth={10 * scale} />
        {fronds.map((d, i) => (
          <path key={i} d={d} strokeWidth={9 * scale} />
        ))}
      </g>
      <g stroke="currentColor">
        <path d={trunk} strokeWidth={4.5 * scale} />
        {fronds.map((d, i) => (
          <path key={i} d={d} strokeWidth={3.5 * scale} />
        ))}
      </g>
    </g>
  );
}

/** A far-off domed kiosk on the dunes, hazy with distance. */
function FarChhatri({ x, y, w }) {
  return (
    <g>
      <rect x={x - w * 0.42} y={y - w * 0.55} width={w * 0.84} height={w * 0.55} />
      <rect x={x - w * 0.55} y={y - w * 0.62} width={w * 1.1} height={w * 0.08} />
      <path d={`M${x - w * 0.4} ${y - w * 0.62} Q${x - w * 0.4} ${y - w * 1.15} ${x} ${y - w * 1.28} Q${x + w * 0.4} ${y - w * 1.15} ${x + w * 0.4} ${y - w * 0.62} Z`} />
      <rect x={x - 1} y={y - w * 1.5} width="2" height={w * 0.24} />
    </g>
  );
}

/** Placeholder: hazy Sindh horizon: low dunes, date palms and far-off kiosks, softly out of focus. */
export default function DistantArt() {
  return (
    <ArtBoard>
      <defs>
        <linearGradient id="dune-far" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#EDC195" />
          <stop offset="1" stopColor="#E5B184" />
        </linearGradient>
        <linearGradient id="dune-near" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E3AC7E" />
          <stop offset="1" stopColor="#D79A6C" />
        </linearGradient>
      </defs>
      <g fill="#D9A27B" opacity="0.45">
        <FarChhatri x={262} y={648} w={22} />
        <FarChhatri x={1176} y={640} w={26} />
        <FarChhatri x={1236} y={644} w={16} />
      </g>
      <path
        d="M0 660 C160 630 300 650 420 640 C560 628 640 660 760 655 C900 648 1000 622 1140 636 C1260 648 1360 630 1440 640 V900 H0 Z"
        fill="url(#dune-far)"
        opacity="0.7"
      />
      <path
        d="M0 685 C200 664 360 690 520 676 C700 662 820 690 980 680 C1140 670 1300 690 1440 674 V900 H0 Z"
        fill="url(#dune-near)"
        opacity="0.85"
      />
      <g style={{ color: '#A96D4D' }} opacity="0.5">
        <Palm x={170} h={150} lean={-12} />
        <Palm x={240} h={118} lean={8} scale={0.85} />
        <Palm x={1200} h={160} lean={14} />
        <Palm x={1280} h={120} lean={-6} scale={0.85} />
        <Palm x={60} h={100} lean={6} scale={0.75} />
        <Palm x={1385} h={104} lean={-8} scale={0.75} />
      </g>
    </ArtBoard>
  );
}
