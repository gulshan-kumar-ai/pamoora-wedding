import { useRef, useState } from 'react';
import { useLanguage } from '../../i18n';
import { AnimatePresence, motion } from 'framer-motion';
import SectionHeading from '../ui/SectionHeading';

const embedUrl = (q) => `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=15&output=embed`;
const directionsUrl = (q) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`;
/** A pin link if the family gave one, else directions to the Plus Code / coordinates / name; null until known. */
const directionsFor = (venue) => venue.mapUrl || (venue.mapQuery ? directionsUrl(venue.mapQuery) : null);

function PinIcon(props) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" {...props}>
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
    </svg>
  );
}

function VenuePanel({ venue }) {
  const { t } = useLanguage();
  const name = venue.name ?? t('venueTba');
  const directions = directionsFor(venue);
  return (
    <motion.div
      key={venue.id}
      id={`venue-panel-${venue.id}`}
      role="tabpanel"
      aria-labelledby={`venue-tab-${venue.id}`}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="grid overflow-hidden rounded-[1.75rem] border border-gold/70 bg-ivory shadow-[0_24px_60px_rgba(80,30,10,0.14)] lg:grid-cols-[0.9fr_1.1fr]"
    >
      <div className="flex flex-col p-6 sm:p-10">
        <p className="font-sans text-xs font-semibold uppercase tracking-[0.26em] text-saffron-dark">{venue.tab}</p>
        <h3 className="mt-3 font-display text-[2.1rem] font-semibold leading-tight text-crimson">{name}</h3>

        <p className="mt-4 flex items-start gap-3 font-sans text-base font-medium leading-relaxed text-charcoal">
          <PinIcon className="mt-0.5 h-5 w-5 shrink-0 text-crimson" />
          {venue.address}
        </p>

        <div className="mt-6 flex flex-wrap gap-3 lg:mt-auto lg:pt-8">
          {directions ? (
            <a
              href={directions}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-gold bg-sindoor px-6 py-3 font-sans text-[13px] font-semibold text-ivory shadow-[0_8px_20px_rgba(158,27,50,0.3)] transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-marigold focus-visible:ring-offset-2"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true"><path d="M3 11l18-8-8 18-2-8-8-2z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
              {t('directions')}
            </a>
          ) : (
            // No pin yet: the button's place says so, until mapQuery or mapUrl is filled in
            <p className="inline-flex items-center gap-2 rounded-full border border-dashed border-crimson/40 px-6 py-3 font-sans text-[13px] font-semibold uppercase tracking-[0.14em] text-crimson/80">
              <svg viewBox="0 0 24 24" className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true"><path d="M3 11l18-8-8 18-2-8-8-2z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
              {t('directionsTba')}
            </p>
          )}
        </div>
      </div>

      <div className="relative min-h-[220px] border-t border-gold/50 sm:min-h-[320px] lg:min-h-[480px] lg:border-s lg:border-t-0">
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
        <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_0_6px_rgba(253,248,240,0.9)]" aria-hidden="true" />
      </div>
    </motion.div>
  );
}

/** Tabbed location switcher with address, landmarks, directions and an embedded map. */
export default function VenuesSection({ wedding }) {
  // Only the venues the family has named: the Vivah venues in Mithi and Karachi join the tabs once theirs are known
  const venues = wedding.venues.filter((v) => v.name);
  const { t, rtl } = useLanguage();
  const [active, setActive] = useState(0);
  const tabsRef = useRef([]);

  const onKeyDown = (e) => {
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    const dir = e.key === forward ? 1 : e.key === back ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (active + dir + venues.length) % venues.length;
    setActive(next);
    tabsRef.current[next]?.focus();
  };

  return (
    <section id="venues" className="relative bg-ivory-deep px-5 py-14 sm:px-8 sm:py-28" aria-labelledby="venues-heading">
      <div className="mx-auto max-w-6xl">
        <SectionHeading id="venues-heading" eyebrow={t('travelling')} title={t('venuesTitle')} intro={t('venuesIntro')} />

        {/* The tabs: one under another on phones, two by two on tablets, all in one row on wider screens */}
        <div
          role="tablist"
          aria-label={t('locationsAria')}
          onKeyDown={onKeyDown}
          className="mx-auto mt-6 grid max-w-3xl grid-cols-2 gap-1.5 sm:mt-8 rounded-3xl border border-gold/70 bg-ivory p-2 sm:rounded-[2rem] lg:flex lg:max-w-5xl lg:rounded-full"
        >
          {venues.map((v, i) => {
            const selected = i === active;
            return (
              <button
                key={v.id}
                ref={(el) => (tabsRef.current[i] = el)}
                id={`venue-tab-${v.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`venue-panel-${v.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(i)}
                className={`relative flex min-h-[44px] flex-1 items-center justify-center rounded-full px-3 py-2 text-center font-sans text-xs font-semibold tracking-wide transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron min-[380px]:text-sm sm:px-4 sm:py-2.5 ${
                  selected ? 'text-white' : 'text-charcoal hover:text-crimson'
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId="venue-pill"
                    className="absolute inset-0 rounded-full bg-[#9E1B32] shadow-md"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative">{v.tab}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 sm:mt-10">
          <AnimatePresence mode="wait" initial={false}>
            <VenuePanel key={venues[active].id} venue={venues[active]} />
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
