import { Fragment, useLayoutEffect, useRef } from 'react';
import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import ScrollBanner from '../ui/ScrollBanner';
import GaneshaEmblem from '../ui/GaneshaEmblem';
import Ornament from '../ui/Ornament';
import WeddingDays from '../ui/WeddingDays';
import { artwork } from '../../config/artwork';
import { brideFull, groomFull } from '../ui/names';
import { useLanguage } from '../../i18n';
import { useMediaQuery } from '../../hooks/useMediaQuery';

const reveal = {
  hidden: { y: 10 }, // moves in; never faded, so it reads even if the reveal never runs
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};

const SHORT_SCREEN = '(orientation: landscape) and (max-height: 500px)';
const reserveFor = (short) => (short ? 24 : 72);
// Phones (portrait): never shrink the words below easy reading; a card taller than the screen is
// simply scrolled. Larger screens (and phones on their side) may shrink further to show it whole.
const PHONE = '(max-width: 639px) and (orientation: portrait)';
const minFit = () => (window.matchMedia(PHONE).matches ? 0.9 : 0.62);

function useFitToScreen(ref, key) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let frame = 0;
    const fit = () => {
      frame = 0;
      const short = window.matchMedia(SHORT_SCREEN).matches;
      const avail = document.documentElement.clientHeight - reserveFor(short);
      const floor = minFit();
      let s = 1;
      el.style.setProperty('--fit', '1');
      for (let i = 0; i < 5; i += 1) {
        const h = el.offsetHeight;
        if (h <= avail || s <= floor) break;
        s = Math.max(floor, s * (avail / h) * 0.99);
        el.style.setProperty('--fit', s.toFixed(3));
      }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(fit); };
    fit();
    let lastW = window.innerWidth;
    let lastH = document.documentElement.clientHeight;
    const onResize = () => {
      const w = window.innerWidth;
      const h = document.documentElement.clientHeight;
      if (w === lastW && Math.abs(h - lastH) < 2) return;
      lastW = w; lastH = h; schedule();
    };
    window.addEventListener('resize', onResize);
    document.fonts?.ready.then(schedule);
    document.fonts?.addEventListener?.('loadingdone', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', onResize);
      document.fonts?.removeEventListener?.('loadingdone', schedule);
    };
  }, [ref, key]);
}

/* ── Typography helpers ──────────────────────────────────────────── */
/* On the dark crimson scroll all text is ivory / gold — not dark charcoal */

function Lineage({ template, names, className = '', small = false }) {
  const [before, after = ''] = template.split('{name}');
  return (
    <p className={`font-display leading-snug text-ivory/90 ${small ? 'text-[12px]' : 'text-[clamp(14px,0.95em,16px)]'} ${className}`}>
      {before}<bdi className="font-semibold text-gold-light">{names}</bdi>{after}
    </p>
  );
}

/* Letter-by-letter animated name.
   Each word's letters are wrapped in a nowrap span so the browser can only
   break at real spaces — never mid-word (e.g. "(Gaurav)" stays on one line). */
function AnimatedLetters({ text, className }) {
  const words = text.split(' ');
  let globalIndex = 0;

  return (
    <motion.span
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.5 }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.04 } } }}
      className={className}
    >
      {words.map((word, wi) => {
        const chars = [...word];
        const wordStart = globalIndex;
        globalIndex += chars.length + 1;
        return (
          <Fragment key={wi}>
            <span style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
              {chars.map((ch, ci) => (
                <motion.span
                  key={wordStart + ci}
                  variants={{
                    hidden: { y: 7 },
                    show: { opacity: 1, y: 0, transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] } },
                  }}
                  style={{ display: 'inline-block' }}
                >
                  {ch}
                </motion.span>
              ))}
            </span>
            {wi < words.length - 1 && ' '}
          </Fragment>
        );
      })}
    </motion.span>
  );
}

function Name({ honorific, name }) {
  return (
    <div dir="ltr" className="flex min-w-0 w-full flex-col items-center overflow-hidden">
      {honorific && (
        <span className="font-caps font-bold tracking-[0.24em] text-[#F6C77A]"
              style={{ fontSize: 'max(12px, 0.8em)' }}>
          {honorific}
        </span>
      )}
      {/* Gold script name on the crimson scroll */}
      <AnimatedLetters
        text={name}
        className="inv-name font-script text-[2.1em] leading-[1.12] sm:text-[2.4em]"
      />
    </div>
  );
}

/* WEDS badge — dark medallion with gold lettering */
const WedsBadge = () => (
  <div className="my-[0.38em] flex w-full items-center gap-[0.5em] px-[0.4em]" aria-hidden="true">
    <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold/50" />
    <span
      className="flex items-center justify-center rounded-full border border-gold/70 px-[0.75em] py-[0.18em] font-caps font-bold tracking-[0.22em] text-gold-light"
      style={{ fontSize: 'max(10px, 0.6em)', background: 'rgba(0,0,0,0.30)' }}
    >
      WEDS
    </span>
    <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold/50" />
  </div>
);

const honorificOf = (prefix, title) => [prefix, title].filter(Boolean).join(' ');

/* Two vertical couple columns with a gold centre divider */
function Couples({ couples }) {
  const { t } = useLanguage();
  const [a, b] = couples;

  // Each couple takes the same four rows (groom · WEDS · bride · her father), shared across both
  // columns through a subgrid: a groom's name that wraps to two lines moves the other side down with
  // it, so the two WEDS, the two brides and the two fathers' lines stay level. The shorter name sits
  // in the middle of its row.
  const CouplePair = ({ couple }) => (
    <div className="row-span-4 grid min-w-0 grid-rows-subgrid justify-items-center">
      <div className="flex w-full self-center">
        <Name honorific={honorificOf(couple.groomPrefix, couple.groomTitle)} name={groomFull(couple)} />
      </div>
      <WedsBadge />
      <div className="flex w-full self-center">
        <Name honorific={honorificOf(couple.bridePrefix, couple.brideTitle)} name={brideFull(couple)} />
      </div>
      {couple.brideParents ? (
        <Lineage template={t('daughterOf')} names={couple.brideParents} className="mt-[0.3em] text-center" />
      ) : (
        <span />
      )}
    </div>
  );

  return (
    <motion.div variants={reveal} className="w-full">
      <div className="grid grid-cols-[1fr_1px_1fr] grid-rows-[repeat(4,auto)] gap-x-[0.5em]">
        <CouplePair couple={a} />
        <div className="row-span-4 mt-[0.4em] self-stretch bg-gradient-to-b from-transparent via-gold/55 to-transparent" />
        <CouplePair couple={b} />
      </div>
    </motion.div>
  );
}

/** Formal invitation card styled as a hanging royal-red scroll. */
export default function InvitationCard({ wedding }) {
  const { family, invitation, couples } = wedding;
  const { t, language } = useLanguage();
  const cardRef = useRef(null);
  const reduce = useReducedMotion();
  const isCoarse = useMediaQuery('(pointer: coarse)');
  useFitToScreen(cardRef, language);

  /* 3-D tilt on cursor (desktop) + subtle scroll-linked entrance pitch */
  const { scrollYProgress } = useScroll({ target: cardRef, offset: ['start end', 'center center'] });
  const scrollPitch = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [5, 0]);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const pointerRotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [4.5, -4.5]), { stiffness: 180, damping: 26 });
  const rotateX = useTransform([pointerRotateX, scrollPitch], ([px, sx]) => px + sx);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-5, 5]), { stiffness: 180, damping: 26 });
  const sheenX = useSpring(useTransform(mouseX, [-0.5, 0.5], [20, 80]), { stiffness: 160, damping: 26 });
  const sheenY = useSpring(useTransform(mouseY, [-0.5, 0.5], [18, 72]), { stiffness: 160, damping: 26 });
  const sheenBg = useMotionTemplate`radial-gradient(circle at ${sheenX}% ${sheenY}%, rgba(255,235,170,0.14) 0%, rgba(255,235,170,0) 60%)`;

  const handlePointerMove = (e) => {
    if (reduce || isCoarse) return;
    const r = e.currentTarget.getBoundingClientRect();
    mouseX.set(Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5)));
    mouseY.set(Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5)));
  };
  const handlePointerLeave = () => { mouseX.set(0); mouseY.set(0); };

  return (
    <div
      ref={cardRef}
      className="inv-card mx-auto w-full max-w-[min(520px,calc(100vw-24px))] lg:max-w-[min(620px,calc(100vw-24px))] xl:max-w-[min(680px,calc(100vw-24px))] short:max-w-[min(820px,calc(100vw-24px))]"
      style={{ perspective: '1200px' }}
    >
      <motion.div
        style={{
          rotateX,
          rotateY: reduce || isCoarse ? 0 : rotateY,
          transformStyle: reduce || isCoarse ? undefined : 'preserve-3d',
          touchAction: 'pan-y',
        }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerCancel={handlePointerLeave}
      >
        <ScrollBanner
          sheenStyle={reduce || isCoarse ? undefined : { background: sheenBg }}
          contentClassName="px-[max(30px,1.2em)] py-[max(40px,1.8em)] sm:px-[max(46px,2.2em)] sm:py-[max(50px,2.3em)] short:px-[max(40px,2em)] short:py-[max(36px,1.3em)]"
        >

          {/* Om watermark — subtly visible on the dark red */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden" aria-hidden="true">
            <span className="select-none font-script leading-none text-gold opacity-[0.07]"
                  style={{ fontSize: 'min(9em, 38vw)' }}>ॐ</span>
          </div>

          <motion.article
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.1 } } }}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.15 }}
            className="inv-grid relative text-center"
            aria-label={t('invitationAria')}
          >
            {/* Header — hosts & request */}
            <motion.header variants={reveal} className="inv-head flex flex-col items-center">
              <GaneshaEmblem image={artwork.ganesha} label={t('ganesha')} className="h-[3.8em] w-[3.8em] drop-shadow-[0_0_14px_rgba(255,214,120,0.35)]" />
              <p dir="ltr" className="inv-gilt mt-[0.45em] font-caps text-[max(13px,0.86em)] font-bold tracking-[0.22em]">
                {invitation.mantra}
              </p>
              {family.blessings && (
                <p className="mt-[0.8em] max-w-[26em] font-display text-[1em] italic leading-snug text-ivory/90">
                  {family.blessings}
                </p>
              )}
              <p dir="ltr" className="mt-[0.5em] font-display text-[1.55em] font-bold leading-tight tracking-[0.01em] text-ivory [text-shadow:0_2px_10px_rgba(0,0,0,0.35)]">
                {family.hosts}
              </p>
              <p className="mt-[0.4em] max-w-[30em] text-balance font-display text-[1.08em] leading-snug text-ivory">
                {invitation.request}
              </p>
            </motion.header>

            <div className="inv-orn-1 flex justify-center py-[0.9em]" aria-hidden="true">
              <Ornament className="h-[0.8em] w-[14em]" />
            </div>

            <div className="inv-couples">
              <Couples couples={couples} />
            </div>

            <div className="inv-orn-2 flex justify-center py-[0.9em]" aria-hidden="true">
              <Ornament className="h-[0.8em] w-[14em]" />
            </div>

            {/* Closing */}
            <motion.div variants={reveal} className="inv-close mt-[0.8em] flex flex-col items-center">
              {/* The two weddings, then where the celebrations begin */}
              <div className="inv-dates w-[calc(100%-1.4em)] max-w-[30em] rounded-[0.4em] px-[0.9em] py-[0.6em]">
                <WeddingDays wedding={wedding} tone="dark" className="gap-[0.3em] font-display text-[1.02em] font-semibold text-gold-pale rtl:text-[1.05em]" />
                {wedding.startLine && (
                  <p className="mt-[0.4em] border-t border-gold/30 pt-[0.4em] font-display text-[0.98em] italic text-ivory/90">{wedding.startLine}</p>
                )}
              </div>
              <p className="mt-[0.75em] font-display text-[1.06em] italic text-ivory">{invitation.closing}</p>
              {invitation.quote && (
                <blockquote className="mt-[0.7em] w-full max-w-[30em] border-y border-gold/45 px-[0.6em] py-[0.6em]">
                  <p className="font-display text-[1.06em] italic leading-snug text-ivory">
                    “{invitation.quote}”
                  </p>
                  {invitation.quoteBy && (
                    <cite className="mt-[0.4em] block font-caps text-[max(12px,0.8em)] font-bold not-italic tracking-[0.18em] text-[#F6C77A]">
                      — <bdi>{invitation.quoteBy}</bdi>
                    </cite>
                  )}
                </blockquote>
              )}
              {invitation.compliments && (
                <p className="inv-gilt mt-[0.7em] text-balance font-caps text-[max(12px,0.84em)] font-bold tracking-[0.14em] rtl:tracking-normal">
                  {invitation.compliments}
                </p>
              )}
            </motion.div>
          </motion.article>
        </ScrollBanner>
      </motion.div>
    </div>
  );
}
