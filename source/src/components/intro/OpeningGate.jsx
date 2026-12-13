import { Fragment, memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import Ornament from '../ui/Ornament';
import Toran from '../hero/art/Toran';
import { GoldGradient } from '../ui/Marigold';
import { GateCorner, GateLight, GateMotes, GateSeal, HangingStrings } from './GateDecor';
import { lockScroll } from '../../hooks/useSmoothScroll';
import { LanguageSwitcher, useLanguage } from '../../i18n';

/*
 * The opening, like receiving a royal invitation: a closed card, its two covers held by a band and a
 * wax seal, settles into place before the temple doors. "Open the Invitation" lifts the seal away and
 * swings the covers open on their hinges; on the card inside, the Om and invocation, the title and
 * each couple rise into place in turn, and then "Enter the Celebration", which opens the doors on the
 * page whenever the guest is ready.
 *
 * Every movement is a CSS animation or transition (index.css, "The opening"), which the browser plays
 * on its own, smoothly even while the page behind the doors is still being built on a slow phone. The
 * timings below follow the ones there.
 */

// The doors swing open in 1.2 s while the whole gate fades out over the last moments
const DOOR_SECONDS = 1.2;
const FADE_SECONDS = 0.3;
const EASE_CSS = 'cubic-bezier(0.65, 0, 0.35, 1)';

// Seconds from the tap on "Open the Invitation": the band is away by 0.32 s, the covers swing open
// from 0.4 s to about 2.1 s, and the words rise as the inside comes into view, one group every
// REVEAL_STEP; "Enter the Celebration" rises last, where "Open the Invitation" was.
const REVEAL_START = 1.1;
const REVEAL_STEP = 0.36;
// "Enter the Celebration" answers only after this long (reduced motion: the words are there at once),
// so a double tap on "Open the Invitation", in the same place, can't skip the opening
const ENTER_AFTER = 1.3;
const STILL_ENTER_AFTER = 0.4;

/** "Two Twin Brothers, Two Beautiful Love Stories" in its phrases, so a line only breaks after a comma. */
const phrases = (text) => text.replace(/([,،])\s+/g, '$1\n').split('\n');

/** Seconds since the card began to arrive: since the doors in the page were drawn (gate-boot.js),
 *  or 0 for doors drawn afresh. */
const arrivalElapsed = () =>
  typeof window !== 'undefined' && window.__gateShownAt != null ? Math.max(0, (performance.now() - window.__gateShownAt) / 1000) : 0;

/** A gilded lotus-bud finial crowning an arch: its bead rests on the arch's peak. */
function ArchFinial({ className = '' }) {
  const gold = `finial-${useId().replace(/:/g, '')}`;
  return (
    <svg viewBox="0 0 40 30" className={className} aria-hidden="true">
      <defs>
        <GoldGradient id={gold} />
      </defs>
      <g fill={`url(#${gold})`}>
        <path d="M20 1C25 8 27 13 20 20C13 13 15 8 20 1Z" />
        <path d="M20 20C14 19.5 9 16.5 5.5 12C11 12 16 15 20 20ZM20 20C26 19.5 31 16.5 34.5 12C29 12 24 15 20 20Z" />
        <ellipse cx="20" cy="22.6" rx="7.5" ry="2.3" />
        <circle cx="20" cy="27.4" r="2.4" />
      </g>
      <path d="M18.4 5.5C17 9 17 12.5 19 16" fill="none" stroke="#FFF3C4" strokeOpacity="0.6" strokeWidth="0.9" strokeLinecap="round" />
    </svg>
  );
}

/** One door leaf in burgundy silk, with fine gilded arches drawn on it. `side` is the hinge side. */
const Door = memo(function Door({ side, swing }) {
  const left = side === 'left';
  const place = left ? 'right-[11%]' : 'left-[11%]';
  return (
    <div
      aria-hidden="true"
      className={`gate-door absolute inset-y-0 w-1/2 overflow-hidden ${left ? 'left-0' : 'right-0'}`}
      style={{
        transformOrigin: left ? '0% 50%' : '100% 50%',
        boxShadow: left ? 'inset -16px 0 34px rgba(8,0,3,0.5)' : 'inset 16px 0 34px rgba(8,0,3,0.5)',
        ...(swing && { transform: `rotateY(${left ? -108 : 108}deg)`, transition: `transform ${DOOR_SECONDS}s ${EASE_CSS}` }),
      }}
    >
      {/* Gold seam where the leaves meet */}
      <span className={`absolute inset-y-0 w-[2px] bg-gradient-to-b from-gold-dark via-gold-light to-gold-dark opacity-80 ${left ? 'right-0' : 'left-0'}`} />

      {/* Tall arch: two fine gold lines round a softly shaded recess, crowned with a finial */}
      <div className={`gate-arch-panel absolute top-[8%] h-[57%] w-[72%] ${place} rounded-t-[999px]`}>
        <div className="gate-arch-line absolute inset-[6px] rounded-t-[999px] sm:inset-[9px]" />
        <ArchFinial className="absolute -top-[21px] left-1/2 w-7 -translate-x-1/2 drop-shadow-[0_2px_2px_rgba(0,0,0,0.4)] sm:-top-[25px] sm:w-9" />
      </div>

      {/* Lower panel in the same fine lines */}
      <div className={`gate-arch-panel absolute bottom-[6%] h-[22%] w-[72%] ${place} rounded-[6px]`}>
        <div className="gate-arch-line absolute inset-[6px] rounded-[3px] sm:inset-[9px]" />
      </div>

      {/* Ring handle near the meeting edge */}
      <div className={`absolute top-[66%] flex flex-col items-center drop-shadow-[0_2px_3px_rgba(0,0,0,0.45)] ${left ? 'right-[4%]' : 'left-[4%]'}`}>
        <span className="h-2 w-2 rounded-full bg-[radial-gradient(circle_at_35%_35%,#F6E6A6,#B8922C_60%,#7A5C12)]" />
        <span className="-mt-0.5 h-5 w-5 rounded-full border-2 border-[#C9A24B]" />
      </div>
    </div>
  );
});

/** A fine gold line just inside a cover's edge, open at the seam where the other cover continues it. */
const frame = (left) =>
  `pointer-events-none absolute inset-y-[9px] border border-gold/40 ${left ? 'left-[9px] right-0 rounded-l-[0.7rem] border-r-0' : 'right-[9px] left-0 rounded-r-[0.7rem] border-l-0'}`;

/**
 * One of the invitation's two covers, hinged at the card's outer edge (left or right, whatever the
 * language). Its front is embossed burgundy with gilded edges and half of the arch in the middle; its
 * back, seen as it swings open, is lined.
 */
const Cover = memo(function Cover({ side }) {
  const left = side === 'left';
  // the lining is the cover turned over: its outer edge is on its other side
  return (
    <div aria-hidden="true" className={`gate-flap ${left ? 'gate-flap-l' : 'gate-flap-r'}`}>
      <div className={`gate-face gate-cover ${left ? 'rounded-l-[1.25rem]' : 'rounded-r-[1.25rem]'}`}>
        <span className={frame(left)} />
        <span className={`gate-arch absolute bottom-[8%] top-[10%] w-[66%] border border-gold/45 ${left ? 'right-0 rounded-tl-[999px] border-r-0' : 'left-0 rounded-tr-[999px] border-l-0'}`}>
          <span className={`absolute inset-[5px] border border-gold/20 ${left ? 'right-0 rounded-tl-[999px] border-r-0' : 'left-0 rounded-tr-[999px] border-l-0'}`} />
        </span>
        <GateCorner className={`absolute top-[15px] h-8 w-8 text-gold/75 sm:h-10 sm:w-10 ${left ? 'left-[15px]' : 'right-[15px] -scale-x-100'}`} />
        <GateCorner className={`absolute bottom-[15px] h-8 w-8 text-gold/75 sm:h-10 sm:w-10 ${left ? 'left-[15px] -scale-y-100' : 'right-[15px] -scale-100'}`} />
        <span className="gate-shade" />
      </div>
      <div className={`gate-face gate-lining ${left ? 'rounded-r-[1.25rem]' : 'rounded-l-[1.25rem]'}`}>
        <span className={frame(!left)} />
        <span className="gate-shade" />
      </div>
    </div>
  );
});

/**
 * The opening: the closed invitation before the temple doors, greeting the guest by name on a
 * personal link. "Open the Invitation" (or a tap anywhere) opens the card, which is also the gesture
 * browsers require before music may play; "Enter the Celebration", on the open card, goes in.
 *
 * The same doors and card are written into the page at build time (src/boot/staticGate.jsx), so they
 * show before this script has loaded; these then take their place, looking the same.
 */
export default function OpeningGate({ wedding, guest, onOpen, onEnter, onDone }) {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  // 'closed' → 'open' (the card opens; the guest reads it) → 'enter' (the doors swing open on the
  // page), or 'fade': reduced motion only fades the gate away
  const [phase, setPhase] = useState('closed');
  const [cardOpen, setCardOpen] = useState(false);
  const stageRef = useRef('closed'); // the same, at once (taps and timers read it)
  const openedAt = useRef(0);
  const doneRef = useRef(false);
  const buttonRef = useRef(null);
  const rootRef = useRef(null);
  const [first, second] = wedding.couples;

  // Depth under a mouse: the card, the hanging strings and the toran drift a few pixels against the
  // pointer, the nearer the more (.gate-depth in index.css), as if the guest leaned to look.
  useEffect(() => {
    if (reduce || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    let frame = 0;
    let mx = 0;
    let my = 0;
    const onMove = (e) => {
      mx = (e.clientX / window.innerWidth) * 2 - 1;
      my = (e.clientY / window.innerHeight) * 2 - 1;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        rootRef.current?.style.setProperty('--mx', mx.toFixed(3));
        rootRef.current?.style.setProperty('--my', my.toFixed(3));
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(frame);
    };
  }, [reduce]);

  // Fixed when the doors appear (the page behind them re-renders them while it is built, which must
  // not restart the card's arrival)
  const [elapsed] = useState(arrivalElapsed);

  // The doorway's drawings (hundreds of flowers) never change while the gate is up: drawn once, not
  // again on each re-render, as the tap that opens the card brings (it must not hold up the covers)
  const scenery = useMemo(
    () => ({
      light: <GateLight />,
      strings: <HangingStrings animate={!reduce} />,
      toran: <Toran className="h-full w-full" shadow="drop-shadow-[0_8px_9px_rgba(10,0,4,0.55)]" animate={false} />,
      motes: <GateMotes />,
    }),
    [reduce],
  );

  // Each group of words on the card inside rises at its own moment after the card opens, in the order
  // they are drawn (so Urdu and Sindhi, with the names before the invitation's words, reveal top to
  // bottom too). `hold`: the next group rises with this one.
  let step = 0;
  const reveal = (className = '', hold = false) => {
    const d = REVEAL_START + REVEAL_STEP * step;
    if (!hold) step += 1;
    return { className: `gate-reveal ${className}`, style: { '--d': `${d.toFixed(2)}s` } };
  };

  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    onDone();
  };

  // Into the page: the doors swing open on it, or (reduced motion) the gate only fades
  const enter = (fade) => {
    stageRef.current = 'leaving';
    onEnter?.();
    setPhase(fade ? 'fade' : 'enter');
    // In case the browser never reports the end of the fade (a hidden tab, say)
    window.setTimeout(finish, ((fade ? 0 : DOOR_SECONDS) + FADE_SECONDS) * 1000 + 600);
  };

  // withMusic: false for "Open without music"
  const open = (withMusic) => {
    const stage = stageRef.current;
    if (stage === 'leaving') {
      finish(); // a tap while the doors open: straight in
      return;
    }
    if (stage === 'open') return; // the card is open: only "Enter the Celebration" goes in
    onOpen(withMusic);
    stageRef.current = 'open';
    openedAt.current = performance.now();
    setCardOpen(true);
    setPhase('open');
    // The button fades away: the keyboard's place stays in the dialog (Tab reaches the language
    // choice, then "Enter the Celebration"), without a ring to draw the eye
    rootRef.current?.focus({ preventScroll: true });
  };

  // "Enter the Celebration": the guest has read the card
  const enterCelebration = () => {
    if (stageRef.current !== 'open') return;
    if (performance.now() - openedAt.current < (reduce ? STILL_ENTER_AFTER : ENTER_AFTER) * 1000) return;
    enter(reduce);
  };

  useEffect(() => {
    lockScroll(true);
    // Until now the doors written into the page answered taps (see index.html's boot script in
    // vite.config.js); from here these doors do, and carry out a tap the guest has already made.
    window.__gateLive = true;
    window.__gateShownAt = undefined; // a replay of the doors (Welcome back) brings the card afresh
    const early = window.__gateRequest;
    window.__gateRequest = undefined;
    document.documentElement.removeAttribute('data-boot-pending');
    if (early) open(early !== 'silent');
    else buttonRef.current?.focus({ preventScroll: true });
    return () => lockScroll(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // A tap anywhere opens the card like "Open the Invitation" (once open, nothing: the guest may be reading)
  const tapDoors = (event) => {
    if (event.target.closest('button, a, [role="group"]')) return;
    open(true);
  };

  const leaving = phase === 'enter' || phase === 'fade';

  const card = (
    <>
      {/* a printed card's fine gold frame, a second line within it with a flourish at each corner, and
          a glint of light across it */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-[8px] rounded-[0.8rem] border border-gold/45" />
      <span aria-hidden="true" className="pointer-events-none absolute inset-[13px] rounded-[0.5rem] border border-gold/[0.18]" />
      <GateCorner className="absolute left-[18px] top-[18px] h-6 w-6 text-gold/60 sm:h-8 sm:w-8" />
      <GateCorner className="absolute right-[18px] top-[18px] h-6 w-6 -scale-x-100 text-gold/60 sm:h-8 sm:w-8" />
      <GateCorner className="absolute bottom-[18px] left-[18px] h-6 w-6 -scale-y-100 text-gold/60 sm:h-8 sm:w-8" />
      <GateCorner className="absolute bottom-[18px] right-[18px] h-6 w-6 -scale-100 text-gold/60 sm:h-8 sm:w-8" />
      <span aria-hidden="true" className="gate-glint gate-glint-inner" />

      {/* 1 · Om and the invocation */}
      <div {...reveal('flex flex-col items-center')}>
        <span aria-hidden="true" className="gold-foil inline-block font-deva text-[clamp(1.9rem,5.4svh,3.1rem)] leading-[1.15] short:text-[1.5rem] [@media(max-height:600px)]:text-[1.45rem]">
          ॐ
        </span>
        {/* Latin capitals: spaced in every language (!, past the Urdu and Sindhi reset in index.css) */}
        {wedding.invocation && (
          <p dir="ltr" className="mt-[0.6svh] font-caps text-[clamp(0.68rem,1.75svh,0.9rem)] font-semibold uppercase !tracking-[0.24em] text-gold-light/90 short:mt-0 short:whitespace-nowrap short:text-[0.68rem] short:!tracking-[0.14em]">
            {wedding.invocation}
          </p>
        )}
      </div>

      {/* 2 · The title, in capitals, and 3 · the line under it */}
      {wedding.subtitle && (
        <h2 {...reveal('nastaliq mt-[1.4svh] max-w-full font-display text-[clamp(1.7rem,min(7.4vw,4.9svh),3rem)] font-semibold uppercase leading-[1.06] tracking-[0.05em] [text-wrap:balance] rtl:text-[clamp(1.95rem,min(8.6vw,5.6svh),3.6rem)] short:mt-1 short:text-[clamp(1.3rem,6.8svh,1.75rem)]')}>
          <span className="gold-foil">{wedding.subtitle}</span>
        </h2>
      )}
      {wedding.tagline && (
        <p {...reveal('nastaliq mt-[0.9svh] max-w-full font-display text-[clamp(1rem,min(4.4vw,2.6svh),1.4rem)] font-medium italic leading-snug text-ivory-deep/90 [text-wrap:balance] short:mt-0.5 short:max-w-none short:text-[0.95rem]')}>
          {phrases(wedding.tagline).map((phrase, i) => (
            <Fragment key={i}>
              {i > 0 && ' '}
              <span className="inline-block">{phrase}</span>
            </Fragment>
          ))}
        </p>
      )}

      {/* 4 · The invitation and 5 · the couples, one after the other */}
      <div {...reveal('', true)}>
        <Ornament className="mt-[1.6svh] h-3 w-40 short:hidden [@media(max-height:640px)]:hidden" />
      </div>
      <div id="gate-title" className="flex flex-col items-center">
        {t('gateBefore') && (
          <p {...reveal('nastaliq mt-[1.2svh] max-w-[30ch] font-display text-[clamp(1.02rem,min(4.3vw,2.6svh),1.45rem)] font-medium leading-[1.4] text-ivory/90 [text-wrap:balance] short:max-w-md short:text-[0.95rem]')}>
            {t('gateBefore')}
          </p>
        )}

        <p dir="ltr" {...reveal('gate-reveal-name mt-[1.4svh] font-display text-[clamp(1.6rem,min(7.2vw,4.8svh),3rem)] font-semibold leading-[1.12] tracking-[0.01em] text-gold-pale short:mt-1 short:text-[clamp(1.1rem,6svh,1.5rem)]')}>
          {first.gateName || first.groom} <span className="font-medium italic text-gold-light">&amp;</span> {second.gateName || second.groom}
        </p>

        {t('gateAfter') && (
          <p {...reveal('nastaliq mt-[1svh] max-w-[30ch] font-display text-[clamp(1.02rem,min(4.3vw,2.6svh),1.45rem)] font-medium leading-[1.4] text-ivory/90 [text-wrap:balance] short:max-w-md short:text-[0.95rem]')}>
            {t('gateAfter')}
          </p>
        )}
      </div>
    </>
  );
  // "Enter the Celebration" rises after the last of the words
  const enterDelay = REVEAL_START + REVEAL_STEP * step + 0.2;

  return (
    <div
      ref={rootRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gate-title"
      tabIndex={-1}
      data-open={cardOpen ? '' : undefined}
      className="fixed inset-0 z-[60] overflow-hidden overscroll-none outline-none"
      style={{
        perspective: '1600px',
        '--gate-elapsed': `${elapsed.toFixed(3)}s`,
        ...(leaving && {
          opacity: 0,
          transition: `opacity ${FADE_SECONDS}s ease ${phase === 'enter' ? DOOR_SECONDS - 0.15 : 0}s`,
          ...(phase === 'fade' && { pointerEvents: 'none' }),
        }),
      }}
      onTransitionEnd={(e) => e.target === e.currentTarget && e.propertyName === 'opacity' && finish()}
      onClick={tapDoors}
    >
      {/* Farthest: the doors. Then the lamplight on them, the marigold strings hanging in front of
          them, the toran above, and nearest, the invitation. */}
      <Door side="left" swing={phase === 'enter'} />
      <Door side="right" swing={phase === 'enter'} />

      <div
        className="pointer-events-none absolute inset-0 z-[5]"
        style={phase === 'enter' ? { opacity: 0, transition: 'opacity 0.5s ease' } : undefined}
      >
        {scenery.light}
      </div>

      {/* Marigold strings at either side; they rise away with the toran as the doors open */}
      <div
        className="pointer-events-none absolute inset-0 z-[8]"
        style={phase === 'enter' ? { transform: 'translateY(-45%)', opacity: 0, transition: `transform 0.9s ${EASE_CSS}, opacity 0.7s ${EASE_CSS}` } : undefined}
      >
        <div className="gate-depth absolute inset-0" style={{ '--depth': 8 }}>
          {scenery.strings}
        </div>
      </div>

      {/* Toran over the doorway (still: its strands' sway would repaint it on every frame) */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[clamp(84px,12.5vw,170px)]"
        style={phase === 'enter' ? { transform: 'translateY(-110%)', opacity: 0, transition: `transform 0.8s ${EASE_CSS}, opacity 0.8s ${EASE_CSS}` } : undefined}
        aria-hidden="true"
      >
        {/* a little wider than the screen, so its drift under the mouse never shows an edge */}
        <div className="gate-depth absolute -inset-x-3 inset-y-0" style={{ '--depth': 5 }}>
          {scenery.toran}
        </div>
      </div>

      {/* Motes of gold that rise round the card as it opens */}
      <div className="pointer-events-none absolute inset-0 z-[15]" style={phase === 'enter' ? { opacity: 0, transition: 'opacity 0.5s ease' } : undefined}>
        {scenery.motes}
      </div>

      {/* The invitation, with the language choice above it and the way in below (phones held sideways:
          the card at one side, both beside it). Sizes follow the screen's height, so "Open the
          Invitation" is on screen from a small iPhone to a laptop. (short:! — on phones held sideways
          the sm: sizes would otherwise win, as their CSS comes later.)
          data-gate-card: the build writes this part into the page once per language. */}
      <div
        data-gate-card=""
        className="absolute inset-0 z-20 flex flex-col overflow-y-auto overflow-x-hidden overscroll-contain px-3 pb-[max(2svh,env(safe-area-inset-bottom))] pt-[clamp(64px,11svh,150px)] text-center short:px-6 short:pt-3"
        style={phase === 'enter' ? { opacity: 0, transform: 'scale(1.03)', pointerEvents: 'none', transition: 'opacity 0.5s ease, transform 0.6s ease' } : undefined}
      >
        <div className="m-auto grid w-full max-w-[min(22rem,calc(100vw-1.5rem))] justify-items-center sm:max-w-md lg:max-w-xl short:!max-w-[min(48rem,calc(100vw-2rem))] short:grid-cols-[minmax(0,1fr)_14rem] short:items-center short:gap-x-6">
          <div className="short:col-start-2 short:row-start-1 short:self-end">
            <div className="gate-controls-in" style={{ '--d': '0.8s' }}>
              <LanguageSwitcher tone="dark" />
            </div>
          </div>

          {/* The card: the inside (in the page's flow, so it sets the size), the two covers over it,
              and over them the band with its seal */}
          <div className="mt-[1.6svh] w-full short:col-start-1 short:row-span-2 short:row-start-1 short:mt-0">
            <div className="gate-depth" style={{ '--depth': 12 }}>
              <div className="gate-stage relative">
                <div className="gate-invite relative">
                  <div className="gate-card relative flex w-full flex-col items-center rounded-[1.25rem] px-5 py-[clamp(1.25rem,3.4svh,2.9rem)] sm:px-12 lg:px-16 short:!px-6 short:py-3.5 [@media(max-height:600px)]:py-3.5">
                    {card}
                  </div>
                  <Cover side="left" />
                  <Cover side="right" />

                  <div className="gate-band-layer absolute inset-0 flex items-center rounded-[1.25rem]" style={{ '--seal': 'clamp(3.9rem,10svh,5.5rem)' }}>
                    <span aria-hidden="true" className="gate-glint gate-glint-cover" />
                    <div className="relative flex w-full flex-col items-center">
                      <GateSeal className="gate-seal relative z-10 -mb-[calc(var(--seal)*0.5)] h-[var(--seal)] w-[var(--seal)] drop-shadow-[0_5px_5px_rgba(20,0,6,0.55)]" />
                      <div className="gate-band w-full px-5 pb-[clamp(0.6rem,1.7svh,1rem)] pt-[calc(var(--seal)*0.5+0.5rem)]">
                        <p className="font-caps text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-[#86661a] rtl:font-display rtl:text-[1rem] rtl:font-semibold">{t('gateDialog')}</p>
                        {/* On a personal link. data-gate-guest, data-guest-name: the doors written into the page fill in the name */}
                        {guest && (
                          <div data-gate-guest="" className="contents">
                            <p className="nastaliq mt-1 font-display text-[clamp(0.95rem,2.3svh,1.2rem)] italic leading-snug text-[#7a2232]">{t('gateDear')}</p>
                            <p className="mx-auto max-w-[min(22ch,100%)] font-display text-[clamp(1.3rem,min(6vw,3.7svh),2.1rem)] font-semibold leading-[1.1] text-[#4a0c1a] [text-wrap:balance]">
                              <bdi data-guest-name="">{guest.to}</bdi>
                              {t('comma').trim()}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 6 · The way in: "Open the Invitation", then in its place "Enter the Celebration" */}
          <div className="grid short:col-start-2 short:row-start-2 short:self-start">
            <div className="gate-controls [grid-area:1/1]">
              <div className="gate-controls-in flex min-w-0 flex-col items-center" style={{ '--d': '1.05s' }}>
                <button
                  ref={buttonRef}
                  type="button"
                  data-gate-action="open"
                  onClick={() => open(true)}
                  className="group relative mt-[2.6svh] inline-flex min-h-[3rem] items-center gap-3 rounded-full [@media(max-height:600px)]:mt-2 bg-ivory px-6 py-[clamp(0.75rem,2svh,1rem)] font-sans text-[13px] font-semibold uppercase tracking-[0.16em] text-crimson shadow-[0_0_0_3px_rgba(212,175,55,0.75),0_14px_34px_rgba(0,0,0,0.45)] transition hover:bg-gold-pale focus:outline-none focus-visible:ring-4 focus-visible:ring-gold-light rtl:tracking-normal sm:px-8 sm:text-sm lg:px-10 short:mt-3 short:!px-6 short:!text-xs"
                >
                  {/* a gleam of gold passes over it twice, once the card has settled */}
                  <span aria-hidden="true" className="gate-glint gate-glint-button" />
                  <span className="relative rtl:font-display rtl:text-[17px]">{t('gateOpen')}</span>
                </button>
                <p className="mt-1 flex flex-wrap items-center justify-center gap-x-1 font-sans text-[13px] text-ivory/75">
                  <span>
                    <span aria-hidden="true">♪ </span>
                    {t('gateMusic')} ·
                  </span>
                  {/* data-music-toggle: this tap sets the music itself, so the first-tap start leaves it alone */}
                  <button
                    type="button"
                    data-music-toggle=""
                    data-gate-action="silent"
                    onClick={() => open(false)}
                    className="min-h-[44px] px-1.5 underline decoration-gold/60 underline-offset-4 hover:text-ivory focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-light"
                  >
                    {t('gateSilent')}
                  </button>
                </p>
              </div>
            </div>
            <div className="gate-enter flex justify-center [grid-area:1/1]" style={{ '--d': `${enterDelay.toFixed(2)}s` }}>
              <button
                type="button"
                onClick={enterCelebration}
                className="group relative mt-[2.6svh] inline-flex min-h-[3rem] items-center gap-3 self-start rounded-full [@media(max-height:600px)]:mt-2 bg-ivory px-6 py-[clamp(0.75rem,2svh,1rem)] font-sans text-[13px] font-semibold uppercase tracking-[0.16em] text-crimson shadow-[0_0_0_3px_rgba(212,175,55,0.75),0_14px_34px_rgba(0,0,0,0.45)] transition hover:bg-gold-pale focus:outline-none focus-visible:ring-4 focus-visible:ring-gold-light rtl:tracking-normal sm:px-8 sm:text-sm lg:px-10 short:mt-3 short:!px-6 short:!text-xs"
              >
                <span className="relative rtl:font-display rtl:text-[17px]">{t('gateEnter')}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
