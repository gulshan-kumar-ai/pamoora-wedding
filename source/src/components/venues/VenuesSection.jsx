import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../i18n';
import { AnimatePresence, motion } from 'framer-motion';
import SectionHeading from '../ui/SectionHeading';
import { formatEventShortDay, formatTime } from '../events/calendar';
import { useMediaQuery } from '../../hooks/useMediaQuery';

const embedUrl = (q) => `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=15&output=embed`;
const directionsUrl = (q) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`;
/** A pin link if the family gave one, else directions to the Plus Code / coordinates / name; null until known. */
const directionsFor = (venue) => venue.mapUrl || (venue.mapQuery ? directionsUrl(venue.mapQuery) : null);
const dayOf = (event) => event.start ?? event.date;

/* ── Icons ─────────────────────────────────────────────────────── */

const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' };

function PinIcon(props) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" {...stroke} />
    </svg>
  );
}

/** The family home (a haveli with a little dome) or the hall (pillars under a pediment) */
function VenueIcon({ id, ...props }) {
  if (id === 'residence') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
        <path d="M4 20V10l8-6 8 6v10" {...stroke} />
        <path d="M10 20v-5a2 2 0 0 1 4 0v5M3 20h18" {...stroke} />
        <path d="M12 4V2.5" {...stroke} />
      </svg>
    );
  }
  if (id === 'hall') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
        <path d="M3 9l9-5 9 5M4 9h16M3 20h18M5 18h14" {...stroke} />
        <path d="M6.5 9.5v8.5M10 9.5v8.5M14 9.5v8.5M17.5 9.5v8.5" {...stroke} />
      </svg>
    );
  }
  return <PinIcon {...props} />;
}

const DirectionsIcon = (props) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
    <path d="M3 11l18-8-8 18-2-8-8-2z" {...stroke} />
  </svg>
);
const CopyIcon = (props) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
    <rect x="8.5" y="8.5" width="11" height="11" rx="2.2" {...stroke} />
    <path d="M15.5 8.5V6.7a2.2 2.2 0 0 0-2.2-2.2H6.7a2.2 2.2 0 0 0-2.2 2.2v6.6a2.2 2.2 0 0 0 2.2 2.2h1.8" {...stroke} />
  </svg>
);
const CheckIcon = (props) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
    <path d="M5 12.5l4.5 4.5L19 7.5" {...stroke} strokeWidth={2.2} />
  </svg>
);
const ShareIcon = (props) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
    <circle cx="18" cy="5.5" r="2.5" {...stroke} />
    <circle cx="6" cy="12" r="2.5" {...stroke} />
    <circle cx="18" cy="18.5" r="2.5" {...stroke} />
    <path d="M8.2 10.8l7.6-4.1M8.2 13.2l7.6 4.1" {...stroke} />
  </svg>
);

/* ── The venue cards (the tabs) ─────────────────────────────────── */

/** The venue's role after its name in the tab: "Pamoora House · Baraat" → "Baraat" */
const roleOf = (venue) => (venue.tab?.includes('·') ? venue.tab.split('·').pop().trim() : '');

function VenueTab({ venue, count, selected, onSelect, tabRef }) {
  const { t } = useLanguage();
  return (
    <button
      ref={tabRef}
      id={`venue-tab-${venue.id}`}
      type="button"
      role="tab"
      aria-selected={selected}
      aria-controls={`venue-panel-${venue.id}`}
      tabIndex={selected ? 0 : -1}
      onClick={onSelect}
      className={`group relative flex min-h-[64px] items-center gap-3 overflow-hidden rounded-2xl border p-3 text-start transition-[transform,box-shadow,border-color,background-color] duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron sm:gap-4 sm:p-4 ${
        selected
          ? 'border-gold bg-crimson text-ivory shadow-[0_14px_30px_-12px_rgba(122,18,37,0.65)]'
          : 'border-gold/50 bg-ivory text-charcoal hover:-translate-y-0.5 hover:border-gold hover:shadow-[0_12px_26px_-16px_rgba(80,30,10,0.5)]'
      }`}
    >
      {selected && (
        <motion.span
          layoutId="venue-glow"
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(120%_90%_at_0%_0%,rgba(232,163,61,0.35),transparent_60%)]"
          transition={{ type: 'spring', stiffness: 380, damping: 34 }}
        />
      )}
      <span
        className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border sm:h-12 sm:w-12 ${
          selected ? 'border-gold-light/70 bg-white/10 text-gold-pale' : 'border-gold/50 bg-gold-pale/40 text-crimson'
        }`}
      >
        <VenueIcon id={venue.id} className="h-5 w-5 sm:h-6 sm:w-6" />
      </span>
      <span className="relative min-w-0">
        <span className="block font-display text-[1.05rem] font-semibold leading-tight sm:text-[1.25rem]">{venue.name}</span>
        <span className={`mt-0.5 block font-sans text-[11.5px] font-medium sm:text-[12.5px] ${selected ? 'text-gold-pale/90' : 'text-charcoal-soft'}`}>
          {[roleOf(venue), count ? t('eventsHere', { n: count }) : ''].filter(Boolean).join(' · ')}
        </span>
      </span>
    </button>
  );
}

/* ── One venue ──────────────────────────────────────────────────── */

function ActionButton({ onClick, href, icon, children, primary = false }) {
  const cls = `inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border px-4 py-2.5 font-sans text-[13px] font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-marigold focus-visible:ring-offset-2 sm:px-5 ${
    primary
      ? 'border-gold bg-sindoor text-ivory shadow-[0_8px_20px_rgba(158,27,50,0.3)] hover:brightness-110'
      : 'border-gold/60 bg-ivory text-crimson hover:border-gold hover:bg-gold-pale/40'
  }`;
  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {icon}
        {children}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} className={cls}>
      {icon}
      {children}
    </button>
  );
}

function VenuePanel({ venue, events, timeZone, direction, onSwipe }) {
  const { t, language } = useLanguage();
  const name = venue.name ?? t('venueTba');
  const directions = directionsFor(venue);
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);

  const message = [name, venue.address, directions].filter(Boolean).join('\n');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message);
    } catch {
      // Older browsers: a hidden text box and the copy command
      const box = document.createElement('textarea');
      box.value = message;
      box.setAttribute('readonly', '');
      box.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(box);
      box.select();
      document.execCommand('copy');
      box.remove();
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2200);
  };
  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: name, text: [name, venue.address].join('\n'), url: directions || undefined });
        return;
      } catch (e) {
        if (e?.name === 'AbortError') return; // the guest closed the share sheet
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
  };

  // Opening the schedule at one of the venue's ceremonies
  const goTo = (id) => (e) => {
    const target = document.getElementById(`event-${id}`);
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <motion.div
      id={`venue-panel-${venue.id}`}
      role="tabpanel"
      aria-labelledby={`venue-tab-${venue.id}`}
      custom={direction}
      variants={{
        enter: (d) => ({ opacity: 0, x: d * 40 }),
        show: { opacity: 1, x: 0 },
        exit: (d) => ({ opacity: 0, x: d * -40 }),
      }}
      initial="enter"
      animate="show"
      exit="exit"
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      // On phones a sideways swipe over the details moves to the next or previous venue
      drag={onSwipe ? 'x' : false}
      dragDirectionLock
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.18}
      onDragEnd={(_, info) => {
        if (Math.abs(info.offset.x) > 70 && Math.abs(info.offset.x) > Math.abs(info.offset.y)) onSwipe(info.offset.x < 0 ? 1 : -1);
      }}
      className="venue-grid overflow-hidden rounded-[1.75rem] border border-gold/70 bg-ivory shadow-[0_24px_60px_rgba(80,30,10,0.14)]"
    >
      {/* Name, address and the quick actions */}
      <div className="venue-top p-5 pb-4 sm:p-8 sm:pb-5 lg:p-9 lg:pb-5">
        <p className="flex items-center gap-2 font-sans text-xs font-semibold uppercase tracking-[0.24em] text-saffron-dark rtl:tracking-normal">
          <VenueIcon id={venue.id} className="h-4 w-4" />
          {roleOf(venue) || venue.town}
        </p>
        <h3 className="mt-2 font-display text-[1.9rem] font-semibold leading-tight text-crimson sm:text-[2.2rem]">{name}</h3>
        <p className="mt-2 flex items-start gap-2.5 font-sans text-[15px] font-medium leading-relaxed text-charcoal">
          <PinIcon className="mt-0.5 h-5 w-5 shrink-0 text-crimson" />
          {venue.address}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap">
          {directions ? (
            <span className="col-span-2 flex sm:col-span-1">
              <ActionButton href={directions} primary icon={<DirectionsIcon className="h-4 w-4 rtl:-scale-x-100" />}>
                {t('directions')}
              </ActionButton>
            </span>
          ) : (
            // No pin yet: the button's place says so, until mapQuery or mapUrl is filled in
            <p className="col-span-2 inline-flex items-center gap-2 rounded-full border border-dashed border-crimson/40 px-5 py-3 font-sans text-[13px] font-semibold text-crimson/80">
              <DirectionsIcon className="h-4 w-4 rtl:-scale-x-100" />
              {t('directionsTba')}
            </p>
          )}
          <ActionButton onClick={copy} icon={copied ? <CheckIcon className="h-4 w-4 text-[#2E7D4F]" /> : <CopyIcon className="h-4 w-4" />}>
            <span aria-live="polite">{copied ? t('addressCopied') : t('copyAddress')}</span>
          </ActionButton>
          <ActionButton onClick={share} icon={<ShareIcon className="h-4 w-4" />}>
            {t('shareLocation')}
          </ActionButton>
        </div>
      </div>

      {/* The map, with the venue's name on a small glass label */}
      <div className="venue-map relative min-h-[260px] border-y border-gold/50 sm:min-h-[340px] lg:min-h-0 lg:border-y-0 lg:border-s">
        {venue.mapQuery ? (
          <iframe
            title={t('mapOf', { name })}
            src={embedUrl(venue.mapQuery)}
            className="absolute inset-0 h-full w-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[radial-gradient(rgba(212,175,55,0.3)_1px,transparent_1px)] bg-gold-pale/40 px-6 text-center [background-size:18px_18px]">
            <PinIcon className="h-12 w-12 text-crimson/70" />
            <p className="font-display text-xl italic text-charcoal-soft">{t('mapTba')}</p>
          </div>
        )}
        {venue.mapQuery && (
          <span className="pointer-events-none absolute bottom-3 start-3 inline-flex max-w-[calc(100%-5rem)] items-center gap-2 rounded-full border border-gold/60 bg-ivory/90 px-3 py-1.5 font-sans text-[12.5px] font-semibold text-crimson shadow-[0_6px_16px_rgba(40,10,10,0.2)] backdrop-blur-sm">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sindoor/60 motion-reduce:hidden" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-sindoor" />
            </span>
            <span className="truncate">{name}</span>
          </span>
        )}
      </div>

      {/* What happens here, and how to find it */}
      <div className="venue-bottom p-5 pt-5 sm:p-8 sm:pt-6 lg:p-9 lg:pt-4">
        {events.length > 0 && (
          <>
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.24em] text-saffron-dark rtl:tracking-normal">{t('hosting')}</p>
            <ul className="mt-2.5 flex flex-col gap-1.5">
              {events.map((e) => (
                <li key={e.id}>
                  <a
                    href={`#event-${e.id}`}
                    onClick={goTo(e.id)}
                    className="group flex items-center gap-3 rounded-xl border border-transparent px-2 py-1.5 transition hover:border-gold/50 hover:bg-gold-pale/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron -mx-2"
                  >
                    <span className="min-w-[5.4rem] shrink-0 whitespace-nowrap rounded-lg bg-crimson/[0.07] px-2 py-1 text-center font-sans text-[11.5px] font-semibold leading-tight text-crimson">
                      {formatEventShortDay(dayOf(e), timeZone, language)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display text-[1.08rem] font-semibold leading-tight text-charcoal group-hover:text-crimson">{e.short || e.title}</span>
                      {e.start && <span className="block font-sans text-[12px] font-medium text-charcoal-soft">{formatTime(e.start, timeZone, language)}</span>}
                    </span>
                    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-gold transition group-hover:translate-x-0.5 group-hover:text-crimson rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5" aria-hidden="true">
                      <path d="M9 5l7 7-7 7" {...stroke} />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}

        {venue.landmarks?.length > 0 && (
          <div className={events.length ? 'mt-6' : ''}>
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.24em] text-saffron-dark rtl:tracking-normal">{t('findingWay')}</p>
            <ul className="mt-2.5 flex flex-col gap-2">
              {venue.landmarks.map((l) => (
                <li key={l} className="flex items-start gap-2.5 font-sans text-[14px] leading-relaxed text-charcoal">
                  <span aria-hidden="true" className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rotate-45 bg-gold" />
                  {l}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </motion.div>
  );
}

/** Venue cards to choose a venue, then its address, quick actions, what happens there, tips and a map. */
export default function VenuesSection({ wedding }) {
  // Only the venues the family has named: the Vivah venues in Mithi and Karachi join the tabs once theirs are known
  const venues = wedding.venues.filter((v) => v.name);
  const { t, rtl } = useLanguage();
  const [[active, direction], setActive] = useState([0, 0]);
  const tabsRef = useRef([]);
  const touch = useMediaQuery('(pointer: coarse)');
  const eventsAt = (venue) => wedding.events.filter((e) => e.venueId === venue.id);

  const select = (i) => setActive(([cur]) => [i, i === cur ? 0 : i > cur ? 1 : -1]);
  const step = (dir) => {
    const next = (active + dir + venues.length) % venues.length;
    setActive([next, dir]);
    return next;
  };

  const onKeyDown = (e) => {
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    const dir = e.key === forward ? 1 : e.key === back ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    tabsRef.current[step(dir)]?.focus();
  };

  return (
    <section id="venues" className="relative bg-ivory-deep px-5 py-14 sm:px-8 sm:py-28" aria-labelledby="venues-heading">
      <div className="mx-auto max-w-6xl">
        <SectionHeading id="venues-heading" eyebrow={t('travelling')} title={t('venuesTitle')} intro={t('venuesIntro')} />

        <div
          role="tablist"
          aria-label={t('locationsAria')}
          onKeyDown={onKeyDown}
          className={`mx-auto mt-7 grid max-w-4xl gap-2.5 sm:mt-9 sm:gap-4 ${venues.length > 1 ? 'grid-cols-1 min-[420px]:grid-cols-2' : ''} ${venues.length > 2 ? 'lg:grid-cols-4' : ''}`}
        >
          {venues.map((v, i) => (
            <VenueTab
              key={v.id}
              venue={v}
              count={eventsAt(v).length}
              selected={i === active}
              onSelect={() => select(i)}
              tabRef={(el) => (tabsRef.current[i] = el)}
            />
          ))}
        </div>

        {/* On phones, the dots show there is another venue a swipe away */}
        {venues.length > 1 && (
          <div className="mt-3 flex justify-center gap-1.5 lg:hidden" aria-hidden="true">
            {venues.map((v, i) => (
              <span key={v.id} className={`h-1.5 rounded-full transition-all duration-300 ${i === active ? 'w-5 bg-crimson' : 'w-1.5 bg-gold/60'}`} />
            ))}
          </div>
        )}

        <div className="mt-4 sm:mt-8">
          <AnimatePresence mode="wait" initial={false} custom={direction}>
            <VenuePanel
              key={venues[active].id}
              venue={venues[active]}
              events={eventsAt(venues[active])}
              timeZone={wedding.timeZone}
              direction={direction}
              onSwipe={touch && venues.length > 1 ? (dir) => step(rtl ? -dir : dir) : null}
            />
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
