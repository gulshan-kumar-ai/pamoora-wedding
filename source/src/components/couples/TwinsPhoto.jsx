import { useState } from 'react';
import { motion } from 'framer-motion';
import Tilt3D from '../ui/Tilt3D';
import { FiligreeCorners } from './AlbumOrnaments';
import { TWINS_PORTRAIT } from '../../photos';

/**
 * The twins' photograph, the album's frontispiece: the supplied picture, whole and uncropped, on an
 * ivory mat in an antique-gold frame with a row of pearls and filigree corners, and a small engraved
 * plate beneath. It settles into place as it comes into view, then one slow gleam crosses the gold;
 * under a mouse it leans a few degrees towards the pointer.
 */
export default function TwinsPhoto({ alt, label }) {
  const [lit, setLit] = useState(false);
  return (
    <motion.figure
      className="relative mx-auto mb-7 w-[min(100%,24rem)] sm:mb-9 sm:w-[29rem]"
      initial={{ y: 36, rotateX: 12, scale: 0.96 }}
      whileInView={{ y: 0, rotateX: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      onViewportEnter={() => setLit(true)}
      transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
      style={{ transformPerspective: 1200, transformOrigin: '50% 100%' }}
    >
      <Tilt3D maxTilt={4} hoverOnly>
        <div className={`twins-frame${lit ? ' is-lit' : ''}`}>
          <span className="twins-sheen" aria-hidden="true" />
          <span className="twins-pearls" aria-hidden="true" />
          <div className="twins-mat">
            <picture className="block">
              <source srcSet={TWINS_PORTRAIT.webp} type="image/webp" />
              <img
                src={TWINS_PORTRAIT.fallback}
                alt={alt}
                width={449}
                height={431}
                loading="lazy"
                decoding="async"
                className="block h-auto w-full"
              />
            </picture>
          </div>
        </div>
        <div className="pointer-events-none absolute -inset-2.5 sm:-inset-3.5" aria-hidden="true">
          <FiligreeCorners className="h-11 w-11 sm:h-14 sm:w-14" />
        </div>
      </Tilt3D>
      {label && (
        <figcaption className="royal-panel absolute bottom-0 left-1/2 z-10 -translate-x-1/2 translate-y-1/2 whitespace-nowrap px-5 py-1.5 album-label font-caps text-[11px] font-semibold uppercase tracking-[0.32em] text-royal-burgundy sm:px-7 sm:py-2 sm:text-[12px]">
          {label}
        </figcaption>
      )}
    </motion.figure>
  );
}
