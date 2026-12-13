import { formatDate } from '../components/events/calendar.js';

/**
 * The two weddings, one line each on the hero, the invitation card, the share message and the page's
 * description: "Grouve & Payal — 20 January 2027 · Mithi". Made from `couples` and the baraats (the
 * events with a `route`, in the same order as the couples): the baraat's date and the town it goes to.
 * `w` is the wedding config, in any language (localizeWedding).
 */
export function weddingDays(w, lang = 'en') {
  const baraats = w.events.filter((e) => e.route?.to);
  return w.couples.map((c, i) => {
    const baraat = baraats[i];
    return {
      couple: `${c.groom} & ${c.bride}`,
      day: baraat ? formatDate(baraat.date ?? baraat.start, w.timeZone, lang) : '',
      town: baraat?.route.to ?? '',
    };
  });
}

/** "20 January 2027 · Mithi" */
export const dayAndTown = ({ day, town }) => [day, town].filter(Boolean).join(' · ');

/** "Grouve & Payal — 20 January 2027 · Mithi" */
export const weddingDayLine = (d) => [d.couple, dayAndTown(d)].filter(Boolean).join(' — ');
