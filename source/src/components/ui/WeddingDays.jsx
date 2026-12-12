import { useLanguage } from '../../i18n';
import { dayAndTown, weddingDays } from '../../config/weddingDays';

/**
 * The two weddings, one line each: "Grouve & Payal — 19 January 2027 · Mithi".
 * tone="light" on ivory, tone="dark" on the red invitation card, tone="royal" in the hero's
 * ivory-and-gold panel (burgundy names, antique-gold dash).
 */
const TONES = {
  light: { couple: 'text-crimson', dash: 'text-saffron-dark' },
  dark: { couple: 'text-ivory', dash: 'text-gold-light' },
  royal: { couple: 'text-royal-burgundy', dash: 'text-royal-gold' },
};

export default function WeddingDays({ wedding, tone = 'light', className = '' }) {
  const { language } = useLanguage();
  const colours = TONES[tone] ?? TONES.light;
  return (
    <ul className={`flex flex-col items-center gap-[0.15em] ${className}`}>
      {weddingDays(wedding, language).map((d) => (
        <li key={d.couple} className="max-w-full text-balance">
          <bdi className={`font-display text-[1.18em] font-semibold italic ${colours.couple}`}>{d.couple}</bdi>
          <span className={colours.dash}> — </span>
          <span className="inline-block max-w-full">{dayAndTown(d)}</span>
        </li>
      ))}
    </ul>
  );
}
