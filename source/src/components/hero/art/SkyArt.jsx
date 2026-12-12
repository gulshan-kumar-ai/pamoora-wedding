import { motion } from 'framer-motion';
import ArtBoard from '../../layout/ArtBoard';
import { useIsSmallScreen } from '../../../hooks/useMediaQuery';

/* The sun sits low behind the palace's main tower, so the stone is rimmed with light. */
const SUN = { x: 720, y: 330 };

/**
 * Placeholder: golden-hour sky over the palace. A deep apricot zenith warming to a luminous
 * horizon, the sun behind the main tower, slow-turning rays, thin gilded cloud streaks, a few
 * birds, and a soft warm vignette at the upper corners that frames the garland and the title.
 */
export default function SkyArt({ animate = true }) {
  const small = useIsSmallScreen();
  const drift = animate && !small;
  return (
    <ArtBoard>
      <defs>
        <linearGradient id="sky-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#D38E5E" />
          <stop offset="0.16" stopColor="#E3A672" />
          <stop offset="0.36" stopColor="#F0C38E" />
          <stop offset="0.56" stopColor="#F7D8A8" />
          <stop offset="0.74" stopColor="#FBE5BF" />
          <stop offset="1" stopColor="#FCEBCB" />
        </linearGradient>
        <radialGradient id="sun-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#FFF6DC" stopOpacity="1" />
          <stop offset="0.16" stopColor="#FFE9B6" stopOpacity="0.9" />
          <stop offset="0.42" stopColor="#F9CF8A" stopOpacity="0.42" />
          <stop offset="1" stopColor="#F2B878" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ray-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFEFC8" stopOpacity="0.5" />
          <stop offset="1" stopColor="#FFEFC8" stopOpacity="0" />
        </linearGradient>
        {/* Thin cloud streaks: lit cream above, a blush of rose-gold beneath */}
        <radialGradient id="cloud-soft" cx="0.5" cy="0.45" r="0.5">
          <stop offset="0" stopColor="#FFF2DA" stopOpacity="0.8" />
          <stop offset="0.55" stopColor="#FFF0D6" stopOpacity="0.36" />
          <stop offset="1" stopColor="#FFF0D6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="cloud-blush" cx="0.5" cy="0.6" r="0.5">
          <stop offset="0" stopColor="#E9A27A" stopOpacity="0.4" />
          <stop offset="1" stopColor="#E9A27A" stopOpacity="0" />
        </radialGradient>
        {/* Warm vignette in the upper corners: depth, and a quiet frame for the garland */}
        <radialGradient id="sky-vignette" cx="0.5" cy="0.62" r="0.78">
          <stop offset="0.55" stopColor="#8E3F24" stopOpacity="0" />
          <stop offset="1" stopColor="#8E3F24" stopOpacity="0.32" />
        </radialGradient>
      </defs>

      <rect width="1440" height="900" fill="url(#sky-grad)" />

      {/* Slow-turning sun rays */}
      <g opacity="0.16">
        {animate && (
          <animateTransform
            attributeName="transform"
            type="rotate"
            from={`0 ${SUN.x} ${SUN.y}`}
            to={`360 ${SUN.x} ${SUN.y}`}
            dur="300s"
            repeatCount="indefinite"
          />
        )}
        {Array.from({ length: 16 }, (_, i) => (
          <path
            key={i}
            d={`M${SUN.x - 12} ${SUN.y} L${SUN.x} ${SUN.y - 780} L${SUN.x + 12} ${SUN.y} Z`}
            fill="url(#ray-grad)"
            transform={`rotate(${i * 22.5} ${SUN.x} ${SUN.y})`}
          />
        ))}
      </g>

      {/* Sun + halo */}
      <circle cx={SUN.x} cy={SUN.y} r="480" fill="url(#sun-glow)" />
      <circle cx={SUN.x} cy={SUN.y} r="58" fill="#FFF5DA" opacity="0.85" />

      {/* Cloud streaks (radial gradients instead of feGaussianBlur so parallax scaling stays GPU-fast) */}
      <motion.g animate={drift ? { x: [0, 50, 0] } : undefined} transition={{ duration: 70, repeat: Infinity, ease: 'easeInOut' }}>
        <ellipse cx="230" cy="214" rx="270" ry="20" fill="url(#cloud-soft)" opacity="0.8" />
        <ellipse cx="250" cy="226" rx="220" ry="12" fill="url(#cloud-blush)" />
        <ellipse cx="1190" cy="186" rx="280" ry="22" fill="url(#cloud-soft)" opacity="0.75" />
        <ellipse cx="1170" cy="199" rx="230" ry="12" fill="url(#cloud-blush)" />
      </motion.g>
      <motion.g animate={drift ? { x: [0, -40, 0] } : undefined} transition={{ duration: 85, repeat: Infinity, ease: 'easeInOut' }}>
        <ellipse cx="110" cy="352" rx="240" ry="16" fill="url(#cloud-soft)" opacity="0.6" />
        <ellipse cx="1330" cy="372" rx="220" ry="15" fill="url(#cloud-soft)" opacity="0.6" />
        <ellipse cx="1310" cy="382" rx="170" ry="9" fill="url(#cloud-blush)" opacity="0.8" />
      </motion.g>

      {/* Birds crossing the sky */}
      {animate && (
        <motion.g
          initial={{ x: -160 }}
          animate={{ x: 1640 }}
          transition={{ duration: 60, repeat: Infinity, ease: 'linear', delay: 2 }}
          stroke="#6B3326"
          strokeWidth="1.8"
          strokeLinecap="round"
          fill="none"
          opacity="0.4"
        >
          {[
            [0, 150, 1],
            [28, 138, 0.8],
            [52, 160, 0.7],
            [-30, 170, 0.6],
          ].map(([x, y, s], i) => (
            <motion.path
              key={i}
              d={`M${x - 10 * s} ${y} q${5 * s} ${-6 * s} ${10 * s} 0 q${5 * s} ${-6 * s} ${10 * s} 0`}
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 1.6 + i * 0.3, repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}
        </motion.g>
      )}

      <rect width="1440" height="900" fill="url(#sky-vignette)" />
    </ArtBoard>
  );
}
