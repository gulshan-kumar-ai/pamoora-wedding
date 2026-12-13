import { motion } from 'framer-motion';
import { useLanguage } from '../../i18n';
import SectionHeading from '../ui/SectionHeading';
import { mehrabPath } from '../layout/mehrab';
import CalendarMenu from './CalendarMenu';
import {
  eventDateParts,
  formatEventDay,
  formatEventShortDay,
  formatTime,
  formatTimeRange,
  guestDate,
  toEpochMs,
} from './calendar';

/* ─── The schedule, day by day ───
   One burgundy panel per day: the date in a little gold mehrab arch, "Day 1", the date and where the
   day takes place, then that day's ceremonies down a gold timeline, each with its time, venue and dress
   code. One column on phones; two side by side from tablets up (a last odd day sits in the middle). */

// A small colour chip per colour of the ceremony's dress code
const DRESS_CHIPS = {
  sindoor: 'var(--sindoor)',
  marigold: 'var(--marigold)',
  gold: 'var(--gold)',
  ivory: 'var(--ivory)',
  yellow: '#F2C94C',
  green: '#3A7A4F',
  pink: '#D97090',
};

// The date badge: a scalloped mehrab arch with a second, finer arch inside it
const BADGE_W = 60;
const BADGE_H = 100;
const BADGE_OUTER = mehrabPath(BADGE_W - 2, BADGE_H - 2, { x: 1, y: 1, lobes: 3, spring: 0.3 });
const BADGE_INNER = mehrabPath(BADGE_W - 10, BADGE_H - 10, { x: 5, y: 5, lobes: 3, spring: 0.3 });

const EASE = [0.22, 1, 0.36, 1];

function DetailIcon({ kind }) {
  const props = {
    viewBox: '0 0 16 16',
    className: 'mt-[3px] h-3.5 w-3.5 shrink-0 text-gold-light',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.4',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };
  if (kind === 'time') {
    return (
      <svg {...props}>
        <circle cx="8" cy="8" r="6" />
        <path d="M8 4.8v3.4l2.2 1.3" />
      </svg>
    );
  }
  if (kind === 'venue') {
    return (
      <svg {...props}>
        <path d="M8 14s-4.5-3.8-4.5-7.2a4.5 4.5 0 1 1 9 0C12.5 10.2 8 14 8 14z" />
        <circle cx="8" cy="6.8" r="1.5" />
      </svg>
    );
  }
  if (kind === 'host') {
    return (
      <svg {...props}>
        <circle cx="8" cy="5.2" r="2.4" />
        <path d="M3.2 13.5c.6-2.3 2.5-3.6 4.8-3.6s4.2 1.3 4.8 3.6" />
      </svg>
    );
  }
  // dress code: a small paisley
  return (
    <svg {...props}>
      <path d="M9.5 2.5c2.6.6 4 2.9 3.5 5.5-.6 3.2-3.7 5.6-7.2 5.5C3.4 13.4 2 11.9 2.2 10c.2-2 2.4-2.8 3.9-1.8.6-2.3 1.2-4.4 3.4-5.7z" />
      <circle cx="9" cy="8" r="1.2" />
    </svg>
  );
}

/** One line of the card: a gold icon and its text, with the label kept for screen readers. */
function Detail({ icon, label, muted = false, children }) {
  return (
    <div className="flex items-start gap-2">
      <dt className="sr-only">{label}</dt>
      <DetailIcon kind={icon} />
      <dd
        className={
          muted
            ? 'min-w-0 font-sans text-[12.5px] leading-snug text-ivory/70'
            : 'min-w-0 font-sans text-[13.5px] font-medium leading-snug text-ivory/95 sm:text-[14px]'
        }
      >
        {children}
      </dd>
    </div>
  );
}

function DressDots({ colors }) {
  if (!colors?.length) return null;
  return (
    <span className="ms-1.5 inline-flex translate-y-[1px] items-center gap-1 align-baseline" aria-hidden="true">
      {colors.map((c, i) => (
        <span key={i} className="inline-block h-2 w-2 rounded-full ring-1 ring-gold-light/70" style={{ backgroundColor: DRESS_CHIPS[c] || c }} />
      ))}
    </span>
  );
}

function ProvisionalTag() {
  const { t } = useLanguage();
  return (
    <span className="ms-2 inline-block rounded-full bg-marigold/20 px-2 py-px align-middle font-sans text-[11px] font-semibold text-marigold">
      {t('provisional')}
    </span>
  );
}

/** A fine gold flourish for one corner of the card's inner frame (drawn for the top-left). */
function Corner({ className }) {
  return (
    <svg viewBox="0 0 22 22" className={`pointer-events-none absolute h-[18px] w-[18px] text-gold ${className}`} fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" aria-hidden="true">
      <path d="M1.5 12.5V7a5.5 5.5 0 0 1 5.5-5.5h5.5" />
      <path d="M5 9.5V8a3 3 0 0 1 3-3h1.5" strokeOpacity="0.7" />
      <path d="M9 9l2.6 2.6" strokeOpacity="0.8" />
      <path d="M13.2 10.6l1.6 1.6-1.6 1.6-1.6-1.6z" fill="currentColor" stroke="none" />
      <circle cx="16" cy="1.5" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="1.5" cy="16" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

/** The day in a small gold mehrab: weekday, date, month, and the year (or "night" for a ceremony
 *  that starts after midnight, which guests know as the night before). */
function DateBadge({ iso, timeZone, language }) {
  const d = eventDateParts(iso, timeZone, language);
  return (
    <div className="relative shrink-0" style={{ width: BADGE_W, height: BADGE_H }}>
      <svg viewBox={`0 0 ${BADGE_W} ${BADGE_H}`} className="absolute inset-0 h-full w-full" aria-hidden="true">
        <path d={BADGE_OUTER} fill="rgba(20,4,8,0.28)" stroke="#C9A24B" strokeWidth="1.1" />
        <path d={BADGE_INNER} fill="none" stroke="#C9A24B" strokeOpacity="0.45" strokeWidth="0.7" />
        {d.night ? (
          // a crescent moon in the arch for a night ceremony
          <path d="M31.4 9.4a4 4 0 1 0 2.5 6.1 3.2 3.2 0 0 1-2.5-6.1z" fill="#E2CA82" />
        ) : (
          <path d="M30 10l2.1 2.1-2.1 2.1-2.1-2.1z" fill="#E2CA82" />
        )}
      </svg>
      <div aria-hidden="true" className="absolute inset-x-0 bottom-[11px] flex flex-col items-center leading-none">
        <span className="font-sans text-[9.5px] font-semibold uppercase tracking-[0.16em] text-gold-light/90 rtl:text-[11px]">{d.weekday}</span>
        <span className="gold-foil mt-1 font-caps text-[26px] font-semibold leading-none">{d.day}</span>
        <span className="mt-1 font-caps text-[11px] font-semibold uppercase tracking-[0.12em] text-gold-pale rtl:text-[12px]">{d.month}</span>
        <span className="mt-1 font-sans text-[9px] font-medium uppercase tracking-[0.2em] text-gold-light/70 rtl:text-[10.5px]">{d.night || d.year}</span>
      </div>
    </div>
  );
}

const muhuratText = (event, timeZone, language) =>
  event.muhurat && (typeof event.muhurat === 'string' ? event.muhurat : formatTimeRange(event.muhurat.start, event.muhurat.end, timeZone, language));

/* An event's time may not be announced yet (start / end null): its day then comes from `date`. */
const dayOf = (event) => event.start ?? event.date;
const isTimed = (event) => !!(event.start && event.end);

/** The details a calendar app needs for one ceremony, in the guest's language. */
function toCalendarEvent(event, venue, { t, language, timeZone, confirmed }) {
  const muhurat = muhuratText(event, timeZone, language);
  return {
    id: event.id,
    title: event.title,
    // A route runs from its departure (start) to its arrival (end). With only the start known the
    // entry starts then and has no end yet (none is made up); with no time at all, an all-day entry.
    ...(event.start ? { start: event.start, end: event.end } : { date: event.date }),
    location: venue ? `${venue.name ?? t('venueTba')}${t('comma')}${venue.address}` : '',
    // A start time without an end is still a confirmed time (the calendar entry starts then)
    tentative: !confirmed || !event.start,
    details: [
      event.description,
      event.hostedBy && t('calHosted', { v: event.hostedBy }),
      event.dressCode && t('calDress', { v: event.dressCode }),
      muhurat && t('calMuhurat', { v: muhurat }),
      event.start && !event.end && event.route && `${t('arrives', { place: event.route.to })}: ${t('timeTba')}`,
      !event.start && t('calTimeTba'),
      event.start && !confirmed && t('calProvisional'),
    ]
      .filter(Boolean)
      .join('\n'),
  };
}

/** One ceremony on the day's timeline: its time, a gold diamond on the line, and what, where and what to wear. */
function EventRow({ event, venue, timeZone, confirmed, flag, last }) {
  const { t, language } = useLanguage();
  const muhurat = muhuratText(event, timeZone, language);
  const time = event.start
    ? isTimed(event) && !event.route
      ? formatTimeRange(event.start, event.end, timeZone, language)
      : formatTime(event.start, timeZone, language)
    : t('timeTba');
  // The venue's name: its town is in the day's heading
  const place = venue ? venue.name ?? `${t('venueTba')}${t('comma')}${venue.town ?? t('kunri')}` : '';

  return (
    <li id={`event-${event.id}`} className="grid scroll-mt-28 grid-cols-[4.5rem_1.5rem_minmax(0,1fr)] sm:grid-cols-[5.25rem_1.75rem_minmax(0,1fr)]">
      {/* The time, level with the name */}
      <p className="pt-[0.2rem] text-end font-sans text-[13px] font-semibold leading-tight tabular-nums text-gold-light sm:text-[14px]">
        <span className="sr-only">{t('time')}: </span>
        {time}
      </p>

      {/* The timeline: a gold diamond, and the line running on to the next ceremony */}
      <span aria-hidden="true" className="relative flex justify-center">
        {!last && <span className="absolute bottom-0 top-[0.95rem] w-px bg-gradient-to-b from-gold/70 to-gold/25" />}
        <span className="relative mt-[0.42rem] h-[9px] w-[9px] rotate-45 border border-gold-light bg-gold/70 shadow-[0_0_0_3px_rgba(98,16,42,0.95),0_0_10px_rgba(226,202,130,0.45)]" />
      </span>

      <div className={`min-w-0 ${last ? '' : 'pb-5 sm:pb-6'}`}>
        {flag && (
          <span className="mb-1 inline-flex items-center gap-1.5 rounded-full border border-gold-light bg-gradient-to-b from-gold-pale to-gold-light px-2 py-px font-sans text-[10px] font-semibold uppercase tracking-[0.14em] text-crimson-dark rtl:text-[11px]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sindoor" aria-hidden="true" />
            {flag}
          </span>
        )}
        <h5 className="text-balance font-display text-[1.2rem] font-semibold leading-[1.15] text-gold-pale sm:text-[1.3rem]">
          {event.title}
          {event.subtitle && <span className="ms-1.5 font-normal italic text-gold-light/80">({event.subtitle})</span>}
          {event.start && !confirmed && <ProvisionalTag />}
        </h5>
        <dl className="mt-1.5 flex flex-col gap-1">
          {event.route ? (
            // A procession: where it leaves from (at the time on the left) and when it arrives
            <>
              <Detail icon="venue" label={t('venue')}>
                {t('departs', { place: venue?.name ?? event.route.from })}
              </Detail>
              <Detail icon="time" label={t('route')}>
                {t('arrives', { place: event.route.to })} · {event.end ? formatTime(event.end, timeZone, language) : t('timeTba')}
              </Detail>
            </>
          ) : (
            place && (
              <Detail icon="venue" label={t('venue')}>
                {place}
              </Detail>
            )
          )}
          {muhurat && (
            <Detail icon="time" label={t('muhurat')}>
              {t('phere')} · {muhurat}
            </Detail>
          )}
          {event.hostedBy && (
            <Detail icon="host" label={t('hostedBy')}>
              {event.hostedBy}
            </Detail>
          )}
          {event.dressCode && (
            <Detail icon="dress" label={t('dressCode')} muted>
              {event.dressCode}
              <DressDots colors={event.dressColors} />
            </Detail>
          )}
        </dl>
      </div>
    </li>
  );
}

/** A day: its date badge and heading, where it takes place, and its ceremonies on a timeline. */
function DayPanel({ day, venueById, timeZone, confirmed, pointer }) {
  const { t, language } = useLanguage();
  const arrow = language === 'en' ? '→' : '←';
  // Where the day happens: its towns, a baraat as "Kunri → Mithi" (in place of its starting town)
  const routes = day.items.filter(({ event }) => event.route).map(({ event }) => event.route);
  const towns = [
    ...new Set(
      day.items
        .map(({ event }) => (event.route ? `${event.route.from} ${arrow} ${event.route.to}` : venueById[event.venueId]?.town))
        .filter(Boolean),
    ),
  ].filter((town) => !routes.some((r) => r.from === town));

  return (
    <article aria-labelledby={`events-day-${day.day}`} className="event-card relative h-full rounded-[16px] border border-gold/70 p-4 pb-5 sm:p-6">
      {/* The inner frame and its corner flourishes */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-[5px] rounded-[12px] border border-gold/30" />
      <Corner className="start-[3px] top-[3px] rtl:-scale-x-100" />
      <Corner className="end-[3px] top-[3px] -scale-x-100 rtl:scale-x-100" />
      <Corner className="bottom-[3px] start-[3px] -scale-y-100 rtl:-scale-100" />
      <Corner className="bottom-[3px] end-[3px] -scale-100 rtl:-scale-y-100" />

      <header className="relative flex items-center gap-4 border-b border-gold/30 pb-4 sm:gap-5">
        <DateBadge iso={dayOf(day.items[0].event)} timeZone={timeZone} language={language} />
        <div className="min-w-0">
          <p className="font-caps text-[11px] font-bold tracking-[0.26em] text-gold rtl:font-sans rtl:text-[13px] rtl:tracking-normal">{t('dayN', { n: day.n })}</p>
          <h4 id={`events-day-${day.day}`} className="mt-0.5 text-balance font-display text-[1.4rem] font-semibold leading-tight text-gold-pale sm:text-[1.55rem]">
            {day.label}
          </h4>
          {towns.length > 0 && (
            <p className="mt-1 flex items-start gap-1.5 font-sans text-[13px] font-medium text-ivory/75">
              <DetailIcon kind="venue" />
              <span>{towns.join(' · ')}</span>
            </p>
          )}
        </div>
      </header>

      <ol className="relative mt-5" aria-labelledby={`events-day-${day.day}`}>
        {day.items.map(({ event }, i) => (
          <EventRow
            key={event.id}
            event={event}
            venue={venueById[event.venueId]}
            timeZone={timeZone}
            confirmed={confirmed}
            flag={pointer?.event.id === event.id ? pointer.text : ''}
            last={i === day.items.length - 1}
          />
        ))}
      </ol>
    </article>
  );
}

/** Tells the guest what is happening today, or what is next: a tag on that ceremony's card and a
 *  small link to it under the heading. Returns the event and the text, or null when nothing is near. */
function useTodayPointer(events, timeZone, t) {
  const today = guestDate(new Date().toISOString(), timeZone);
  const items = events.map((e) => ({ e, day: guestDate(dayOf(e), timeZone) }));
  const now = items.find((i) => i.day === today);
  if (now) return { event: now.e, text: t('happeningNow') };
  // The nearest future event. All event days are YYYY-MM-DD, so lexical order works.
  const next = items.filter((i) => i.day > today).sort((a, b) => a.day.localeCompare(b.day))[0];
  if (!next) return null;
  // Floor remaining time to whole days so it matches Countdown's days value.
  const ms = toEpochMs(dayOf(next.e), timeZone) - Date.now();
  const n = Math.floor(ms / 86_400_000);
  if (n < 0 || n > 365) return null; // only show once the celebrations are within a year
  if (n === 0) return { event: next.e, text: t('nextUp') };
  const when = t('inNDays', { n });
  return { event: next.e, text: t('nextUp') + ' · ' + when };
}

/**
 * The ceremonies, day by day ("Day 1 · Sunday, 17 January 2027"), and one calendar button below
 * that adds them all.
 */
export default function EventsSection({ wedding }) {
  const { events, venues, timeZone, timingsConfirmed } = wedding;
  const { t, language } = useLanguage();
  const pointer = useTodayPointer(events, timeZone, t);
  const venueById = Object.fromEntries(venues.map((v) => [v.id, v]));
  const confirmed = !!timingsConfirmed;
  // Facebook/Instagram/Android app web views often can't save files; tell those guests what to do
  const inAppBrowser = typeof navigator !== 'undefined' && /; wv\)|FBAN|FBAV|Instagram|Line\//i.test(navigator.userAgent);
  const calendarEvents = events.map((e) => ({
    ...toCalendarEvent(e, venueById[e.venueId], { t, language, timeZone, confirmed }),
    short: e.short,
    day: formatEventShortDay(dayOf(e), timeZone, language),
  }));

  // The ceremonies by day ("Day 1 · Sunday, 17 January 2027")
  const days = [];
  events.forEach((event, index) => {
    const day = guestDate(dayOf(event), timeZone);
    let d = days.find((x) => x.day === day);
    if (!d) {
      d = { day, label: formatEventDay(dayOf(event), timeZone, language), items: [] };
      days.push(d);
    }
    d.items.push({ event, index });
  });
  days.sort((x, y) => x.day.localeCompare(y.day)).forEach((d, i) => { d.n = i + 1; });

  return (
    <section id="events" className="relative bg-ivory px-5 py-14 sm:px-8 sm:py-20" aria-labelledby="events-heading">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:radial-gradient(rgba(212,175,55,0.35)_1px,transparent_1px)] [background-size:22px_22px]"
      />
      <div className="relative mx-auto max-w-6xl">
        <SectionHeading id="events-heading" eyebrow={t('celebrationsEyebrow')} title={t('celebrationsTitle')} />
        {pointer && (
          <p className="mt-6 text-center">
            <a
              href={`#event-${pointer.event.id}`}
              onClick={(e) => {
                const target = document.getElementById(`event-${pointer.event.id}`);
                if (!target) return;
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }}
              className="inline-flex items-center gap-2 rounded-full border border-gold/60 bg-ivory px-3.5 py-1.5 font-sans text-[12.5px] font-semibold text-crimson transition hover:border-gold hover:bg-gold-pale/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron"
            >
              <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-marigold-deep" aria-hidden="true" />
              {pointer.text} · {pointer.event.short}
            </a>
          </p>
        )}
        {!confirmed && (
          <p className="mx-auto mt-5 flex max-w-xl items-start justify-center gap-2 rounded-2xl border border-saffron/40 bg-saffron/10 px-5 py-3 text-center font-sans text-[15px] font-medium leading-relaxed text-charcoal">
            <svg viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 shrink-0 text-saffron-dark" aria-hidden="true">
              <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <path d="M12 7v5l3 2" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
            {t('provisionalNote')}
          </p>
        )}

        <div className="mx-auto mt-9 grid max-w-5xl gap-5 sm:mt-12 md:grid-cols-2 md:gap-6 md:[&>*:last-child:nth-child(odd)]:col-span-2 md:[&>*:last-child:nth-child(odd)]:mx-auto md:[&>*:last-child:nth-child(odd)]:w-full md:[&>*:last-child:nth-child(odd)]:max-w-[calc(50%-0.75rem)]">
          {days.map((d, i) => (
            <motion.div
              key={d.day}
              // Each day rises into place as it comes into view (never hidden while it does)
              initial={{ y: 22, scale: 0.985 }}
              whileInView={{ y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.8, delay: (i % 2) * 0.08, ease: EASE }}
            >
              <DayPanel day={d} venueById={venueById} timeZone={timeZone} confirmed={confirmed} pointer={pointer} />
            </motion.div>
          ))}
        </div>

        <div className="mt-9 flex flex-col items-center gap-3 text-center sm:mt-12">
          <CalendarMenu
            events={calendarEvents}
            label={t('allToCalendar', { n: events.length })}
            fileName="pamoora-wedding.ics"
            calendarName={wedding.subtitle}
          />
          {inAppBrowser && (
            <p className="max-w-md rounded-xl bg-saffron/10 px-4 py-2 font-sans text-sm leading-relaxed text-charcoal">{t('inAppCalendarHint')}</p>
          )}
        </div>
      </div>
    </section>
  );
}
