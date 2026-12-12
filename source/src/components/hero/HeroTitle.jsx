import { motion } from 'framer-motion';
import SacredEmblem from '../ui/SacredEmblem';
import WeddingDays from '../ui/WeddingDays';
import { brideFormal, brideFull, groomFormal, groomFull } from '../ui/names';
import { useLanguage } from '../../i18n';
import { useIntro } from '../../intro';

const isDevanagari = (s) => /[ऀ-ॿ]/.test(s);

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.11, delayChildren: 0.2 } },
};

const rise = {
  hidden: { opacity: 0, y: 18, filter: 'blur(5px)' },
  // Clear the filter once risen: even blur(0px) left in place made the turning Om medallion
  // inside redraw the whole title on every frame.
  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] }, transitionEnd: { filter: 'none' } },
};

/** A hairline of antique gold, fading out from a tiny diamond at its inner end (`side` it lies on). */
function Hairline({ side = 'left', className = '' }) {
  return (
    <span aria-hidden="true" className={`inline-flex items-center ${side === 'left' ? 'flex-row' : 'flex-row-reverse'} ${className}`}>
      <span className={`h-px flex-1 ${side === 'left' ? 'bg-gradient-to-r' : 'bg-gradient-to-l'} from-transparent to-royal-gold`} />
      <span className="mx-[0.3em] h-[0.3em] w-[0.3em] rotate-45 bg-royal-gold" />
    </span>
  );
}

/** Honorific (Dr., Engr.) in antique gold before the full name; names stay left-to-right in every language. */
function Name({ title, name }) {
  return (
    <span dir="ltr" className="royal-halo max-w-full text-balance font-display font-semibold leading-[1.08] tracking-[0.005em] text-royal-burgundy md:whitespace-nowrap short:whitespace-nowrap">
      {title && <span className="mr-[0.24em] align-[0.04em] text-[0.6em] font-medium italic tracking-normal text-royal-gold-deep">{title}</span>}
      {name}
    </span>
  );
}

/** One couple: groom, a gold-ruled "weds", bride. */
function Couple({ couple, weds }) {
  return (
    <motion.span variants={rise} className="flex min-w-0 flex-col items-center">
      <Name title={couple.groomTitle} name={groomFull(couple)} />
      <span className="royal-halo my-[0.1em] flex w-[8.5em] max-w-full items-center justify-center font-display text-[0.52em] font-medium italic leading-tight text-royal-gold-deep md:text-[0.46em] rtl:text-[0.58em]">
        <Hairline side="left" className="flex-1" />
        <span className="px-[0.55em]">{weds}</span>
        <Hairline side="right" className="flex-1" />
      </span>
      <Name title={couple.brideTitle} name={brideFull(couple)} />
    </motion.span>
  );
}

/**
 * The ampersand joining the two couples, in gold leaf: between gold rules running down between
 * the columns (side by side), or across between the couples (stacked on a phone).
 */
function Ampersand() {
  return (
    <motion.span variants={rise} aria-hidden="true" className="flex items-center justify-center md:h-full md:flex-col short:h-full short:flex-col">
      <span className="h-px w-[2.2em] bg-gradient-to-r from-transparent to-royal-gold/80 md:h-auto md:min-h-[0.25em] md:w-px md:flex-1 md:bg-gradient-to-b short:h-auto short:min-h-[0.2em] short:w-px short:flex-1 short:bg-gradient-to-b" />
      <span className="mx-[0.4em] h-[0.16em] w-[0.16em] rotate-45 bg-royal-gold md:mx-0 md:my-[0.16em] short:mx-0 short:my-[0.1em]" />
      <span className="royal-foil px-[0.12em] font-display text-[1.15em] font-medium italic leading-none md:text-[1.2em] short:text-[1.1em]">&amp;</span>
      <span className="mx-[0.4em] h-[0.16em] w-[0.16em] rotate-45 bg-royal-gold md:mx-0 md:my-[0.16em] short:mx-0 short:my-[0.1em]" />
      <span className="h-px w-[2.2em] bg-gradient-to-l from-transparent to-royal-gold/80 md:h-auto md:min-h-[0.25em] md:w-px md:flex-1 md:bg-gradient-to-t short:h-auto short:min-h-[0.2em] short:w-px short:flex-1 short:bg-gradient-to-t" />
    </motion.span>
  );
}

/** A small lotus-quarter of gold in each corner of the details panel. */
function PanelCorners() {
  const corner = 'pointer-events-none absolute h-3.5 w-3.5 text-royal-gold';
  const mark = (
    <svg viewBox="0 0 14 14" className="h-full w-full" aria-hidden="true">
      <path d="M1 13 V5 Q1 1 5 1 H13" fill="none" stroke="currentColor" strokeWidth="1" />
      <path d="M4 10 Q4 4 10 4" fill="none" stroke="currentColor" strokeWidth="0.7" strokeOpacity="0.8" />
      <circle cx="4.2" cy="4.2" r="1.2" fill="currentColor" />
    </svg>
  );
  return (
    <>
      <span className={`${corner} left-1.5 top-1.5`}>{mark}</span>
      <span className={`${corner} right-1.5 top-1.5 -scale-x-100`}>{mark}</span>
      <span className={`${corner} bottom-1.5 left-1.5 -scale-y-100`}>{mark}</span>
      <span className={`${corner} bottom-1.5 right-1.5 -scale-100`}>{mark}</span>
    </>
  );
}

/** Emblem, invocation, subtitle, the two couples' names, and a small panel with where and when. */
export default function HeroTitle({ wedding, style, animate = true }) {
  const { t } = useLanguage();
  const { opened } = useIntro();
  const { invocation, subtitle, couples, startLine, emblem } = wedding;
  const [first, second] = couples;

  return (
    <motion.div
      data-hero-title=""
      style={style}
      className="absolute inset-x-0 top-0 z-20 flex w-full max-w-full flex-col items-center overflow-x-clip px-3 pt-[max(3.6rem,8svh)] text-center will-change-transform sm:px-5 sm:pt-[clamp(60px,9.5svh,104px)] short:pt-[12svh]"
    >
      {/* Golden light gathered round the title: lamplight, not a white wash over the scene */}
      <div
        aria-hidden="true"
        className={`royal-title-glow pointer-events-none absolute left-1/2 top-[6svh] -z-10 h-[64svh] w-[min(1180px,135vw)] -translate-x-1/2 ${animate ? 'amb amb-breathe' : ''}`}
        style={animate ? { '--dur': '9s' } : undefined}
      />

      <motion.div variants={container} initial="hidden" animate={opened ? 'show' : 'hidden'} className="flex w-full max-w-full flex-col items-center">
        <motion.div variants={rise}>
          <SacredEmblem om={emblem.om} swastika={emblem.swastika} animate={animate} />
        </motion.div>

        {invocation && (
          <motion.p
            variants={rise}
            dir="ltr"
            className={`royal-halo mt-[1.1svh] text-royal-burgundy ${
              isDevanagari(invocation)
                ? 'font-deva text-[clamp(0.9rem,2svh,1.05rem)] tracking-wide'
                : 'font-display text-[clamp(1rem,min(4.2vw,2.35svh),1.22rem)] font-medium italic tracking-[0.06em]'
            }`}
            lang={isDevanagari(invocation) ? 'sa' : undefined}
          >
            {invocation}
          </motion.p>
        )}

        {/* "A Double Royal Union": gold-leaf capitals between fine gold rules */}
        <motion.div variants={rise} className="mt-[1.3svh] flex w-full max-w-full items-center justify-center gap-[0.9em] text-[clamp(0.78rem,min(3.55vw,2.3svh),1.4rem)] rtl:text-[clamp(1.1rem,2.6svh,1.4rem)]">
          <Hairline side="left" className="w-[clamp(1.2rem,6vw,5.5rem)] shrink-0" />
          {/* The light sits on a wrapper: on the gold-leaf line itself it would be drawn over the gold */}
          <span className="royal-backlight">
            <p className="royal-foil royal-foil-gleam whitespace-nowrap font-caps font-semibold uppercase leading-none tracking-[0.3em] [margin-inline-end:-0.3em] rtl:font-display rtl:normal-case rtl:tracking-normal rtl:[margin-inline-end:0]">
              {subtitle}
            </p>
          </span>
          <Hairline side="right" className="w-[clamp(1.2rem,6vw,5.5rem)] shrink-0" />
        </motion.div>

        {/* The two couples, of equal weight: stacked on phones, side by side from tablets up (and on
            phones held sideways), each name kept to one line there */}
        <h1 className="mt-[1.8svh] grid w-full max-w-[min(96vw,1180px)] grid-cols-1 justify-items-center gap-y-[0.3em] text-[clamp(1.28rem,min(6.3vw,3.9svh),2.3rem)] md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:items-stretch md:gap-x-[0.6em] md:text-[clamp(1.5rem,min(3.1vw,5.3svh),3.25rem)] short:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] short:items-stretch short:gap-x-[0.6em] short:gap-y-0 short:text-[clamp(1rem,5.4svh,1.6rem)]">
          <span className="sr-only">
            {groomFormal(first)} {t('weds')} {brideFormal(first)}, {groomFormal(second)} {t('weds')} {brideFormal(second)}
          </span>
          <span aria-hidden="true" className="contents">
            <Couple couple={first} weds={t('weds')} />
            <Ampersand />
            <Couple couple={second} weds={t('weds')} />
          </span>
        </h1>

        {/* Where and when: a small ivory-and-gold panel */}
        <motion.div variants={rise} className="mt-[2.2svh] flex w-full max-w-full justify-center px-1 [@media(max-height:720px)]:mt-[1.6svh] short:mt-[1.2svh]">
          <div className="royal-panel relative max-w-[min(94vw,760px)] px-[clamp(1.1rem,4vw,2.2rem)] py-[clamp(0.5rem,1.5svh,0.9rem)] text-[clamp(0.8rem,min(3.5vw,1.95svh),1.02rem)] rtl:text-[clamp(0.9rem,2svh,1.1rem)] short:px-[1.4rem] short:py-[0.3rem] short:text-[0.78rem]">
            <PanelCorners />
            <p className="text-balance font-display text-[1.2em] font-medium italic leading-snug text-royal-burgundy">{startLine}</p>
            <span aria-hidden="true" className="mx-auto my-[0.45em] flex w-[min(15rem,70%)] items-center [@media(max-height:720px)]:my-[0.25em] short:hidden">
              <span className="h-px flex-1 bg-gradient-to-r from-transparent to-royal-gold/80" />
              <span className="mx-[0.5em] h-[0.32em] w-[0.32em] rotate-45 border border-royal-gold" />
              <span className="h-px flex-1 bg-gradient-to-l from-transparent to-royal-gold/80" />
            </span>
            {/* The two weddings, one line each; side by side with a gold rule between on wider screens */}
            <WeddingDays
              wedding={wedding}
              tone="royal"
              className="font-display font-medium leading-snug text-charcoal md:flex-row md:justify-center md:gap-x-[1.4em] md:[&>li+li]:border-s md:[&>li+li]:border-royal-gold/60 md:[&>li+li]:ps-[1.4em] short:flex-row short:justify-center short:gap-x-[1.2em] short:[&>li+li]:border-s short:[&>li+li]:border-royal-gold/60 short:[&>li+li]:ps-[1.2em]"
            />
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
