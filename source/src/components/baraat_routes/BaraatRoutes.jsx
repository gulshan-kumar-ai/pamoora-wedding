import { useEffect, useId, useMemo, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { useLanguage } from '../../i18n';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { weddingDays } from '../../config/weddingDays';
import Ornament from '../ui/Ornament';
import { MarigoldDefs, bloom } from '../ui/Marigold';
import Diorama from './diorama/Diorama';
import { LAYOUTS } from './diorama/layout';
import { useJourney } from './diorama/useJourney';

/**
 * The Two Baraats: from Kunri, Grouve's baraat sets out for Mithi and Gulshan's for Karachi.
 * A miniature landscape in CSS 3D (see diorama/) with the two journeys drawn in gold as the section
 * scrolls into view. It is a symbolic illustration of the journeys, not a map: the towns' places and
 * the routes are composed for the story, not taken from geography.
 *
 * The couples, days and towns come from the wedding config (weddingDays: the Vivah events and their
 * venues), the same lines the hero shows; Kunri is the baraats' starting town.
 *
 * Hover (or tap, or focus) a place to light it: Kunri lights its marker and both routes, a bride's
 * town lights its own route and plaque. On desktop the pointer tilts the camera a few degrees.
 */

/** A small cluster of marigolds and leaves for the frame's upper corners. */
function CornerMarigolds({ flip = false }) {
  const id = `bm-${useId().replace(/:/g, '')}`;
  return (
    <svg viewBox="0 0 64 40" className={`h-9 w-14 sm:h-11 sm:w-[4.5rem] ${flip ? '-scale-x-100' : ''}`} aria-hidden="true">
      <defs>
        <MarigoldDefs id={id} />
      </defs>
      <path d="M6 10 C18 8 30 14 40 26" fill="none" stroke="#6F7E45" strokeWidth="1.4" />
      <path d="M22 11 C26 4 33 3 38 5 C33 8 28 10 22 11 Z M30 18 C36 14 43 15 47 19 C41 20 35 20 30 18 Z" fill="#7C8A52" />
      {bloom(id, { x: 12, y: 12, r: 9, kind: 'orange', key: 'a' })}
      {bloom(id, { x: 25, y: 20, r: 7, kind: 'gold', turn: 40, key: 'b' })}
      {bloom(id, { x: 36, y: 29, r: 5.5, kind: 'saffron', turn: 15, key: 'c' })}
    </svg>
  );
}

/** Gold filigree for a corner of the burgundy frame. */
function FrameCorner({ className }) {
  return (
    <svg viewBox="0 0 40 40" className={`absolute h-8 w-8 sm:h-10 sm:w-10 ${className}`} aria-hidden="true">
      <path d="M1 22 C1 10 10 1 22 1" fill="none" stroke="#B89552" strokeWidth="1.4" />
      <path d="M6 16 C6 10 10 6 16 6" fill="none" stroke="#571A1C" strokeOpacity="0.55" strokeWidth="1" />
      <path d="M8 2 L11 5 L8 8 L5 5 Z" fill="#B89552" />
      <circle cx="8" cy="5" r="1.1" fill="#8E3025" />
    </svg>
  );
}

export default function BaraatRoutes({ wedding }) {
  const { t, language } = useLanguage();
  const reduce = useReducedMotion();
  const tall = useMediaQuery('(max-width: 699px)');
  const L = tall ? LAYOUTS.tall : LAYOUTS.wide;
  const uid = `br-${useId().replace(/:/g, '')}`;
  const sectionRef = useRef(null);
  const rootRef = useRef(null);
  const rigRef = useRef(null);
  const latin = language === 'en';

  const text = useMemo(() => {
    const days = weddingDays(wedding, language);
    const baraat = wedding.events?.find((e) => e.route?.from);
    const home = wedding.venues?.find((v) => v.id === baraat?.venueId);
    return { kunri: baraat?.route?.from ?? home?.town ?? '', start: t('baraatRoutesStart'), days };
  }, [wedding, language, t]);

  useJourney({ sectionRef, rootRef, rigRef, L, reduce });

  // Highlights are set on the diorama's root as data-focus (CSS does the rest), without a render
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    let hover = null;
    let keyed = null;
    let pinned = null;
    const placeOf = (el) => el?.closest?.('[data-place]')?.dataset.place ?? null;
    const sync = () => {
      const f = hover || keyed || pinned;
      if (f) root.dataset.focus = f;
      else delete root.dataset.focus;
      root.querySelectorAll('.dio-plaque').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.place === pinned)));
    };
    const over = (e) => {
      if (e.pointerType !== 'mouse') return;
      hover = placeOf(e.target);
      sync();
    };
    const out = (e) => {
      if (e.pointerType !== 'mouse') return;
      hover = placeOf(e.relatedTarget);
      sync();
    };
    // a tap (or click) lights a place until the next tap; a tap elsewhere puts it out
    const click = (e) => {
      const p = placeOf(e.target);
      pinned = p && p !== pinned ? p : null;
      sync();
    };
    const focusIn = (e) => {
      keyed = e.target.matches?.(':focus-visible') ? placeOf(e.target) : null;
      sync();
    };
    const focusOut = () => {
      keyed = null;
      sync();
    };
    root.addEventListener('pointerover', over);
    root.addEventListener('pointerout', out);
    root.addEventListener('click', click);
    root.addEventListener('focusin', focusIn);
    root.addEventListener('focusout', focusOut);
    return () => {
      root.removeEventListener('pointerover', over);
      root.removeEventListener('pointerout', out);
      root.removeEventListener('click', click);
      root.removeEventListener('focusin', focusIn);
      root.removeEventListener('focusout', focusOut);
    };
  }, []);

  // Ambient touches (Kunri's glow, the horses' gait) run only while the section is on screen
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) root.dataset.live = '';
      else delete root.dataset.live;
    });
    io.observe(root);
    return () => io.disconnect();
  }, []);

  const width = tall ? 'min(100%, 470px)' : `min(100%, 1180px, ${((0.86 * L.fit.w) / L.fit.h) * 100}svh)`;

  return (
    <section
      ref={sectionRef}
      id="baraat-routes"
      aria-labelledby="baraat-routes-heading"
      className="baraat-journey relative isolate px-4 pb-14 pt-14 sm:px-8 sm:pb-20 sm:pt-20"
    >
      {/* 1 · the section above recedes into shade as this one rises over it */}
      <div aria-hidden="true" className="baraat-veil pointer-events-none absolute inset-x-0 bottom-full h-[22vh]" />

      {/* burgundy frame with gold corners and a few marigolds */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-2.5 rounded-[1.25rem] border border-royal-burgundy/25 sm:inset-5">
        <div className="absolute inset-1.5 rounded-[1rem] border border-royal-gold/45" />
        <FrameCorner className="-left-px -top-px" />
        <FrameCorner className="-right-px -top-px -scale-x-100" />
        <FrameCorner className="-bottom-px -left-px -scale-y-100" />
        <FrameCorner className="-bottom-px -right-px -scale-100" />
        <div className="absolute left-3 top-2 sm:left-5 sm:top-3">
          <CornerMarigolds />
        </div>
        <div className="absolute right-3 top-2 sm:right-5 sm:top-3">
          <CornerMarigolds flip />
        </div>
      </div>

      <header className="baraat-head relative mx-auto max-w-3xl px-6 text-center sm:px-10">
        <h2
          id="baraat-routes-heading"
          className={
            latin
              ? 'font-caps text-[clamp(1.75rem,4.6vw,3.3rem)] font-semibold uppercase leading-[1.12] tracking-[0.12em] text-royal-burgundy'
              : 'nastaliq font-display text-[clamp(2.1rem,5.4vw,3.5rem)] font-semibold leading-[1.3] text-royal-burgundy'
          }
        >
          {t('baraatRoutesTitle')}
        </h2>
        <Ornament className="mx-auto mt-3 h-3 w-44 sm:mt-4 sm:w-56" />
        <span className="royal-backlight mt-2 inline-block sm:mt-3">
          <p
            className={`royal-foil font-display font-semibold leading-snug ${
              latin ? 'text-[clamp(1.3rem,2.7vw,2.05rem)] italic' : 'text-[clamp(1.35rem,3vw,2.1rem)]'
            }`}
          >
            {t('baraatRoutesSubtitle')}
          </p>
        </span>
        <p className="mx-auto mt-3 max-w-[36rem] font-display text-[clamp(1.05rem,1.7vw,1.3rem)] leading-relaxed text-charcoal-soft sm:mt-4">
          {t('baraatRoutesIntro')}
        </p>
      </header>

      <figure className="relative mx-auto mt-4 sm:mt-6" style={{ width }}>
        <div
          ref={rootRef}
          className="dio-root"
          role="group"
          aria-label={t('baraatRoutesAlt')}
          data-layout={tall ? 'tall' : 'wide'}
          style={{
            aspectRatio: `${L.fit.w} / ${L.fit.h}`,
            '--fw': `${L.fit.w}px`,
            '--fh': `${L.fit.h}px`,
            '--persp': `${L.camera.persp}px`,
            '--btop': `${L.boardTop}px`,
            '--pitch': `${L.camera.pitch}deg`,
          }}
        >
          <div className="dio-fit">
            <div className="dio-stage">
              <div ref={rigRef} className="dio-rig">
                <Diorama L={L} uid={uid} text={text} />
              </div>
            </div>
          </div>
        </div>
        <figcaption
          className={`relative z-10 mt-2 flex items-center justify-center gap-2.5 text-center text-royal-gold-deep sm:mt-3 ${
            latin ? 'font-caps text-[10px] uppercase tracking-[0.22em] sm:text-[11px]' : 'font-sans text-xs'
          }`}
        >
          <span aria-hidden="true" className="h-px w-8 bg-gradient-to-r from-transparent to-royal-gold sm:w-14" />
          <span className="max-w-[44rem] [text-wrap:balance]">{t('baraatRoutesNote')}</span>
          <span aria-hidden="true" className="h-px w-8 bg-gradient-to-l from-transparent to-royal-gold sm:w-14" />
        </figcaption>
      </figure>
    </section>
  );
}
