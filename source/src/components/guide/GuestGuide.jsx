import { useId } from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '../../i18n';
import SectionHeading from '../ui/SectionHeading';

/** Each icon gets its own gold gradient id, so two icons on the page never share (or lose) one. */
function useGold() {
  const id = `guide-gold-${useId().replace(/:/g, '')}`;
  return {
    props: {
      viewBox: '0 0 64 64',
      fill: 'none',
      stroke: `url(#${id})`,
      strokeWidth: 2.2,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      'aria-hidden': true,
      className: 'h-14 w-14',
    },
    defs: (
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#E3C25C" />
          <stop offset="1" stopColor="#9C7A1E" />
        </linearGradient>
      </defs>
    ),
  };
}

function TravelIcon() {
  const gold = useGold();
  return (
    <svg {...gold.props}>
      {gold.defs}
      <path d="M8 44 H56" stroke="#BF9E3D" />
      <path d="M12 44 V30 a4 4 0 0 1 4 -4 H40 l8 8 h4 a4 4 0 0 1 4 4 V44" fill="#E67E22" fillOpacity="0.12" />
      <circle cx="20" cy="46" r="5" fill="#FDF8F0" />
      <circle cx="46" cy="46" r="5" fill="#FDF8F0" />
      <path d="M18 26 V20 M30 26 V20 M14 20 H34" stroke="#A93226" />
      <path d="M40 18 l6 -6 m0 0 l2 8 m-2 -8 l-8 2" stroke="#A93226" strokeWidth="1.6" />
    </svg>
  );
}

function AttireIcon() {
  const gold = useGold();
  return (
    <svg {...gold.props}>
      {gold.defs}
      <circle cx="48" cy="14" r="6" stroke="#E67E22" />
      <path d="M48 4 v2 M48 22 v2 M38 14 h2 M56 14 h2" stroke="#E67E22" strokeWidth="1.6" />
      <path d="M24 10 h12 l4 8 l-6 4 v32 H26 V22 l-6 -4 z" fill="#A93226" fillOpacity="0.12" />
      <path d="M26 30 h8 M26 38 h8 M26 46 h8" strokeWidth="1.4" />
      <path d="M14 24 l6 -6 M46 24 l-6 -6" strokeWidth="1.4" />
    </svg>
  );
}

function HospitalityIcon() {
  const gold = useGold();
  return (
    <svg {...gold.props}>
      {gold.defs}
      <path d="M12 34 c0 -10 8 -18 20 -18 s20 8 20 18" fill="#E67E22" fillOpacity="0.12" />
      {/* plain gold: a box-relative gradient paints nothing on a line with no height */}
      <path d="M8 34 H56" stroke="#BF9E3D" />
      <path d="M32 16 v-4 M28 12 h8" stroke="#A93226" />
      <path d="M18 44 c4 6 10 8 14 8 s10 -2 14 -8" />
      <path d="M24 34 v4 a8 8 0 0 0 16 0 v-4" stroke="#A93226" strokeWidth="1.6" />
    </svg>
  );
}

/** A number still holding the 'X' placeholders (or too short) is not shown to guests. */
export const isRealNumber = (phone = '') => !/x/i.test(phone) && phone.replace(/\D/g, '').length >= 10;

function PhoneIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[18px] w-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
    </svg>
  );
}

function ChatIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-[18px] w-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
      <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
    </svg>
  );
}

/** "Prem U. Pamoora" → "PP": first and last name, skipping initials. */
const initialsOf = (name = '') => {
  const words = name.split(/\s+/).filter((w) => w && !/\.$/.test(w));
  return ((words[0]?.[0] || '') + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase();
};

function Coordinator({ c }) {
  const { t } = useLanguage();
  const digits = c.phone.replace(/\D/g, '');
  return (
    <li className="overflow-hidden rounded-2xl border border-gold/50 bg-white/80 text-start shadow-[0_10px_26px_-14px_rgba(110,40,15,0.35)]">
      <div className="flex items-center gap-3.5 px-4 pt-4 sm:px-5 sm:pt-5">
        <span
          aria-hidden="true"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(145deg,#9B1F33,#5E0F1E)] font-display text-[1.15rem] font-semibold tracking-wide text-gold-light ring-2 ring-gold/70 ring-offset-2 ring-offset-white"
        >
          {initialsOf(c.name)}
        </span>
        <div className="min-w-0">
          <p className="font-display text-[1.35rem] font-semibold leading-tight text-charcoal">{c.name}</p>
          <p className="mt-0.5 font-sans text-[13px] leading-snug text-charcoal-soft">{c.role}</p>
        </div>
      </div>
      <p className="mx-4 mt-3.5 rounded-xl border border-dashed border-gold/60 bg-ivory px-3 py-2 text-center font-sans text-[1.08rem] font-semibold tracking-[0.06em] text-crimson sm:mx-5">
        <bdi dir="ltr">{c.phone}</bdi>
      </p>
      <div className="grid grid-cols-2 gap-2.5 p-4 sm:px-5 sm:pb-5">
        <a
          href={`tel:${c.phone.replace(/\s/g, '')}`}
          aria-label={`${t('call')} ${c.name}, ${c.phone}`}
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[linear-gradient(180deg,#B3253D,#8A1A2C)] px-3 font-sans text-[14px] font-semibold text-white shadow-[0_8px_16px_-8px_rgba(138,26,44,0.8)] transition hover:brightness-110 active:scale-[0.98]"
        >
          <PhoneIcon />
          {t('call')}
        </a>
        <a
          href={`https://wa.me/${digits}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-[linear-gradient(180deg,#25935D,#1A6B43)] px-3 font-sans text-[14px] font-semibold text-white shadow-[0_8px_16px_-8px_rgba(26,107,67,0.8)] transition hover:brightness-110 active:scale-[0.98]"
        >
          <ChatIcon />
          {t('whatsapp')}
        </a>
      </div>
    </li>
  );
}

/** A small gilt flourish for a card corner; `flip` mirrors it for the other corners. */
function Corner({ className = '', flip = '' }) {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true" className={`pointer-events-none absolute h-7 w-7 text-gold/80 ${flip} ${className}`} fill="none" stroke="currentColor" strokeWidth="1.3">
      <path d="M2 22 V8 a6 6 0 0 1 6 -6 H22" />
      <path d="M6 18 V10 a4 4 0 0 1 4 -4 H18" opacity="0.55" />
      <circle cx="2" cy="25" r="1.4" fill="currentColor" stroke="none" />
      <circle cx="25" cy="2" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

function Column({ icon, title, children, index }) {
  return (
    <motion.article
      initial={{ y: 28 }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.8, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
      className="relative flex flex-col items-center rounded-[1.9rem] border-[1.5px] border-transparent px-5 pb-10 pt-8 text-center shadow-[0_26px_60px_-18px_rgba(110,40,15,0.3)] [background:linear-gradient(180deg,#FFFDF8,#FAF1E1)_padding-box,linear-gradient(140deg,#EED79A,#B8913A_38%,#F4E3AE_58%,#A8842F)_border-box] sm:px-8"
    >
      <Corner className="left-3 top-3" />
      <Corner className="right-3 top-3" flip="-scale-x-100" />
      <Corner className="bottom-3 left-3" flip="-scale-y-100" />
      <Corner className="bottom-3 right-3" flip="-scale-x-100 -scale-y-100" />
      <span className="flex h-[4.5rem] w-[4.5rem] items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#FFFDF6,#F3E2BC)] ring-1 ring-gold/70 shadow-[0_0_0_7px_rgba(227,194,92,0.14),0_12px_24px_-10px_rgba(150,90,20,0.45)]">
        <span className="block scale-[0.78]">{icon}</span>
      </span>
      <h3 className="mt-4 font-display text-[1.7rem] font-semibold leading-tight text-crimson">{title}</h3>
      <span aria-hidden="true" className="mt-2 flex items-center gap-2">
        <span className="h-px w-10 bg-gradient-to-r from-transparent to-gold" />
        <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
        <span className="h-px w-10 bg-gradient-to-l from-transparent to-gold" />
      </span>
      <div className="mt-3 w-full">{children}</div>
    </motion.article>
  );
}

function Points({ points }) {
  return (
    <ul className="space-y-3 text-start">
      {points.map((p) => (
        <li key={p} className="flex gap-3 font-sans text-[15px] leading-relaxed text-charcoal">
          <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rotate-45 bg-saffron" aria-hidden="true" />
          {p}
        </li>
      ))}
    </ul>
  );
}

/** Who to contact: the real coordinators, else the family's WhatsApp, else "reply to whoever invited you". */
function Contacts({ hospitality, familyWhatsApp }) {
  const { t } = useLanguage();
  const real = hospitality.coordinators.filter((c) => isRealNumber(c.phone));

  if (real.length) {
    return (
      <>
        <p className="mx-auto max-w-[22rem] font-sans text-[15px] leading-relaxed text-charcoal-soft">{hospitality.intro}</p>
        <ul className="mt-5 space-y-3">
          {real.map((c) => (
            <Coordinator key={c.phone} c={c} />
          ))}
        </ul>
      </>
    );
  }

  return (
    <>
      <p className="font-sans text-[15px] leading-relaxed text-charcoal">{t('contactFallback')}</p>
      {familyWhatsApp && (
        <a
          href={`https://wa.me/${familyWhatsApp}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#1F7A4D] px-5 py-3 font-sans text-[13px] font-semibold text-white shadow-md hover:brightness-110"
        >
          {t('messageFamily')}
        </a>
      )}
    </>
  );
}

/** "Things to Know": who to contact, with travel and arrival beside it when the guide has a `travel` block. */
export default function GuestGuide({ wedding }) {
  const { travel, hospitality } = wedding.guide;
  const { t } = useLanguage();
  return (
    <section className="relative bg-ivory-deep px-5 py-14 sm:px-8 sm:py-16" aria-labelledby="guide-heading">
      <div className="mx-auto max-w-6xl">
        <SectionHeading id="guide-heading" eyebrow={t('guideEyebrow')} title={t('guideTitle')} intro="" />
        <div className={`mx-auto mt-8 grid gap-6 md:items-start ${travel ? 'max-w-4xl md:grid-cols-2' : 'max-w-[28rem]'}`}>
          {travel && (
            <Column icon={<TravelIcon />} title={travel.title} index={0}>
              <Points points={travel.points} />
            </Column>
          )}
          <Column icon={<HospitalityIcon />} title={hospitality.title} index={travel ? 1 : 0}>
            <Contacts hospitality={hospitality} familyWhatsApp={wedding.rsvp.whatsapp} />
          </Column>
        </div>
      </div>
    </section>
  );
}
