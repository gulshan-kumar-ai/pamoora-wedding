import { useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import ArchPortrait from './ArchPortrait';
import GalleryCarousel from './GalleryCarousel';
import TwinsPhoto from './TwinsPhoto';
import { FiligreeCorners } from './AlbumOrnaments';
import Ornament from '../ui/Ornament';
import { brideFull, groomFull } from '../ui/names';
import { useLanguage } from '../../i18n';
import { scrollToY } from '../../hooks/useSmoothScroll';

/*
 * Meet the Couples, as a royal wedding album: the twins' photograph as its frontispiece, then one
 * album page per couple, chosen with two tabs along the top of the page. Both pages lie in the same
 * place (so nothing below moves when the guest switches); the open one is on top, and switching
 * turns it gently aside while the other settles in, the way a page of an album is turned.
 */

const EASE = [0.22, 1, 0.36, 1];

/** The two album tabs. The burgundy of the chosen tab slides across as the choice changes. */
function AlbumTabs({ couples, active, onChange }) {
  const { t, rtl } = useLanguage();
  const tabs = useRef([]);

  const onKeyDown = (e) => {
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    const n = couples.length;
    let next = null;
    if (e.key === forward) next = (active + 1) % n;
    else if (e.key === back) next = (active - 1 + n) % n;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = n - 1;
    if (next == null) return;
    e.preventDefault();
    onChange(next);
    tabs.current[next]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label={t('chooseCouple')}
      onKeyDown={onKeyDown}
      className="relative z-10 mx-auto -mb-px flex w-full max-w-[36rem] items-end gap-1.5 px-3 sm:gap-2.5 sm:px-6"
    >
      {couples.map((c, i) => {
        const selected = i === active;
        return (
          <button
            key={c.groom}
            ref={(el) => (tabs.current[i] = el)}
            type="button"
            role="tab"
            id={`couple-tab-${i}`}
            aria-selected={selected}
            aria-controls={`couple-panel-${i}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(i)}
            className={`album-tab group relative flex min-h-[52px] flex-1 items-center justify-center px-2 pb-2.5 pt-3 font-display text-[17px] font-semibold leading-none transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-royal-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory-deep min-[380px]:text-lg sm:min-h-[60px] sm:px-4 sm:text-2xl ${
              selected ? 'text-royal-ivory' : 'text-royal-burgundy hover:text-royal-red'
            }`}
          >
            {selected && (
              <motion.span
                layoutId="album-tab"
                aria-hidden="true"
                className="album-tab-active absolute inset-x-0 -top-1.5 bottom-0"
                transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              >
                <span className="album-tab-gem" />
              </motion.span>
            )}
            <span className="relative whitespace-nowrap" dir="ltr">
              {c.groom} <span className={`italic ${selected ? 'text-royal-gold' : 'text-royal-gold-deep'}`}>&amp;</span> {c.bride}
            </span>
          </button>
        );
      })}
    </div>
  );
}

// The words of an open page arrive one after another; on a closed page they wait out of sight, ready
// to arrive again the next time it opens (after it has finished turning away)
const words = {
  rest: { opacity: 0, y: 14 },
  open: (i) => ({ opacity: 1, y: 0, transition: { duration: 0.8, delay: 0.32 + i * 0.09, ease: EASE } }),
  closed: { opacity: 0, y: 14, transition: { duration: 0, delay: 0.6 } },
};

/** One album page: the groom, the couple and their story, the bride (and their photos, once added). */
function CouplePage({ couple, index, active, opened, side }) {
  const { t } = useLanguage();
  const photos = couple.gallery.filter((g) => g.src);
  const pair = `${couple.groom} & ${couple.bride}`;
  const shown = active && opened;

  // A closed page lies turned aside towards the side it was turned to: lifted off the album about
  // the page's own edge, a few degrees only, and faded out. While it turns it lies over the page
  // that is opening; once turned it is hidden (by CSS, a moment after it closes).
  const page = {
    rest: { opacity: 1, rotateY: 0, x: 0 },
    open: { opacity: 1, rotateY: 0, x: 0, transition: { duration: 0.8, delay: 0.2, ease: EASE } },
    closed: { opacity: 0, rotateY: 16 * side, x: 14 * side, transition: { duration: 0.55, ease: [0.4, 0, 0.2, 1] } },
  };

  return (
    <motion.div
      id={`couple-panel-${index}`}
      role="tabpanel"
      aria-labelledby={`couple-tab-${index}`}
      aria-hidden={active ? undefined : 'true'}
      inert={active ? undefined : ''}
      tabIndex={active ? 0 : -1}
      className={`album-paper relative flex flex-col justify-center ${active ? 'visible' : 'invisible [transition:visibility_0s_linear_0.6s]'} px-4 pb-7 pt-8 focus:outline-none focus-visible:ring-2 focus-visible:ring-royal-gold sm:px-10 sm:pb-11 sm:pt-12 lg:px-12 [grid-area:1/1]`}
      style={{ zIndex: active ? 1 : 2, transformPerspective: 1800, transformOrigin: side < 0 ? '0% 50%' : '100% 50%' }}
      variants={page}
      initial={false}
      animate={active ? (opened ? 'open' : 'rest') : 'closed'}
    >
      <div className="pointer-events-none absolute inset-2.5 sm:inset-3.5" aria-hidden="true">
        <FiligreeCorners className="h-7 w-7 sm:h-10 sm:w-10" />
      </div>

      <div className="relative grid items-center gap-y-6 sm:gap-y-9 lg:grid-cols-[1fr_1.22fr_1fr] lg:gap-x-8 xl:gap-x-12">
        <div className="mx-auto grid w-full max-w-[34rem] grid-cols-2 items-start gap-x-3 sm:gap-x-8 lg:contents">
          <ArchPortrait
            name={groomFull(couple)}
            title={couple.groomTitle}
            role={t('theGroom')}
            photo={couple.groomPhoto}
            alt={t('portraitOf', { name: groomFull(couple) })}
            initial={couple.groom}
            tone="groom"
            shown={shown}
            className="lg:order-1 lg:self-start"
          />
          <ArchPortrait
            name={brideFull(couple)}
            title={couple.brideTitle}
            role={t('theBride')}
            photo={couple.bridePhoto}
            alt={t('portraitOf', { name: brideFull(couple) })}
            initial={couple.bride}
            tone="bride"
            shown={shown}
            className="lg:order-3 lg:self-start"
          />
        </div>

        <div className="text-center lg:order-2">
          <motion.p variants={words} custom={0} className="album-label font-sans text-[11px] font-semibold uppercase tracking-[0.28em] text-royal-gold-deep sm:text-[12px]">
            {couple.tagline}
          </motion.p>
          <h3 dir="ltr" className="mt-3 flex flex-wrap items-baseline justify-center gap-x-3 font-display font-semibold leading-none text-royal-burgundy lg:mt-4 lg:flex-col lg:items-center lg:gap-y-1">
            <motion.span variants={words} custom={1} className="text-[clamp(2.2rem,9vw,3rem)] lg:text-[clamp(3rem,4.4vw,3.9rem)]">
              {couple.groom}
            </motion.span>
            <motion.span variants={words} custom={2} className="flex items-center gap-3 text-[clamp(2.1rem,8.5vw,2.8rem)] lg:text-[3.4rem]">
              <span className="hidden h-px w-12 bg-gradient-to-r from-transparent to-royal-gold lg:block" aria-hidden="true" />
              <span key={shown ? 'lit' : 'unlit'} className={`royal-foil px-1 font-normal italic ${shown ? 'royal-foil-gleam' : ''}`}>
                &amp;
              </span>
              <span className="hidden h-px w-12 bg-gradient-to-l from-transparent to-royal-gold lg:block" aria-hidden="true" />
            </motion.span>
            <motion.span variants={words} custom={3} className="text-[clamp(2.2rem,9vw,3rem)] lg:text-[clamp(3rem,4.4vw,3.9rem)]">
              {couple.bride}
            </motion.span>
          </h3>
          <motion.div variants={words} custom={4}>
            <Ornament className="mx-auto mt-4 h-3 w-44 sm:mt-5 sm:w-52" />
          </motion.div>
          <motion.p variants={words} custom={5} className="mx-auto mt-4 max-w-md font-display text-[1.2rem] leading-relaxed text-charcoal sm:mt-5 sm:text-xl">
            {couple.story}
          </motion.p>
        </div>
      </div>

      {/* The gallery appears once real photos are added in wedding.js */}
      {photos.length > 0 && (
        <div className="relative mt-10 sm:mt-14">
          <p className="mb-6 text-center font-sans text-xs font-semibold uppercase tracking-[0.26em] text-royal-gold-deep">{t('moments')}</p>
          <GalleryCarousel items={photos} label={t('galleryLabel', { couple: pair })} />
        </div>
      )}
    </motion.div>
  );
}

/** Warm cream chapter: the twins' photograph, then an album page for each couple, chosen with tabs. */
export default function CouplesSection({ wedding }) {
  const { couples } = wedding;
  const [active, setActive] = useState(0);
  const { t, rtl } = useLanguage();
  const albumRef = useRef(null);
  const bookRef = useRef(null);
  // The first page opens (its portraits and words settle in) once the album is in view
  const opened = useInView(bookRef, { once: true, amount: 0.2 });

  const choose = (i) => {
    if (i === active) return;
    setActive(i);
    // On a short screen, bring the whole page up above the floating dock (keeping the tabs in view)
    requestAnimationFrame(() => {
      const album = albumRef.current?.getBoundingClientRect();
      if (!album) return;
      const over = album.bottom - (window.innerHeight - 96);
      const by = Math.min(over, album.top - 16);
      if (over > 0 && by > 24) scrollToY(window.scrollY + by, 0.9);
    });
  };

  const twins = `${groomFull(couples[0])} & ${groomFull(couples[1])} · ${t('twins')}`;

  return (
    <section className="relative bg-ivory-deep px-4 pb-16 pt-8 sm:px-8 sm:pb-28 sm:pt-14" aria-labelledby="couples-heading">
      <h2 id="couples-heading" className="sr-only">
        {t('meetTitle')}
      </h2>
      {/* warm light behind the frontispiece */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[42rem] bg-[radial-gradient(ellipse_44%_50%_at_50%_34%,rgba(255,244,214,0.75),rgba(255,244,214,0))]" />

      <div className="relative mx-auto max-w-6xl">
        <TwinsPhoto alt={twins} label={t('twins')} />

        <motion.div
          ref={albumRef}
          className="mt-12 sm:mt-16"
          initial={{ y: 30, rotateX: 6 }}
          whileInView={{ y: 0, rotateX: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 1, ease: EASE }}
          style={{ transformPerspective: 1600, transformOrigin: '50% 0%' }}
        >
          <AlbumTabs couples={couples} active={active} onChange={choose} />

          {/* The album: a still page underneath (with the edges of the pages below it) and the
              couples' pages on top of it, in one place */}
          <div ref={bookRef} className="relative isolate">
            <div aria-hidden="true" className="album-base absolute inset-0">
              <span className="album-edge album-edge-1" />
              <span className="album-edge album-edge-2" />
              <div className="album-paper absolute inset-0" />
            </div>
            <div className="relative grid">
              {couples.map((c, i) => (
                <CouplePage
                  key={c.groom}
                  couple={c}
                  index={i}
                  active={i === active}
                  opened={opened}
                  // a page before the open one rests turned to the spine's side, a later one to the other
                  side={(i < active ? -1 : 1) * (rtl ? -1 : 1)}
                />
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
