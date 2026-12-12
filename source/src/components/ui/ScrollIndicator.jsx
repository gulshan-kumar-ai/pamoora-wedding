import { motion } from 'framer-motion';
import { useLanguage } from '../../i18n';

/** Gold arrow in a ring: the cue where the words would crowd the text above them. */
function CompactCue({ style, onClick, cue }) {
  return (
    <motion.div
      className="absolute inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 flex justify-center short:hidden"
      style={style}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 2.2, duration: 1 }}
    >
      <button
        type="button"
        onClick={onClick}
        aria-label={cue}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-gold/70 bg-ivory/85 text-crimson shadow-[0_4px_18px_rgba(169,50,38,0.2)] focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron"
      >
        <svg viewBox="0 0 24 24" className="amb amb-nudge h-5 w-5" style={{ '--dur': '1.8s' }} aria-hidden="true">
          <path d="M6 9.5l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
    </motion.div>
  );
}

/**
 * "Scroll to Enter" cue with a gold bead travelling down a fine line; `compact` gives just a gold arrow.
 * tone="dark" sets it in ivory, for a dark ground (the hero's burgundy carpet).
 */
export default function ScrollIndicator({ style, onClick, label, compact = false, tone = 'light' }) {
  const dark = tone === 'dark';
  const { t } = useLanguage();
  const cue = label || t('scroll');
  if (compact) return <CompactCue style={style} onClick={onClick} cue={cue} />;
  return (
    <motion.div
      data-scroll-cue=""
      className="absolute inset-x-0 bottom-[max(1rem,2.5svh,env(safe-area-inset-bottom))] z-30 flex justify-center short:hidden"
      style={style}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 2.2, duration: 1 }}
    >
      <button
        type="button"
        onClick={onClick}
        className="group flex min-h-[44px] flex-col items-center gap-3 rounded-full px-4 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron [@media(max-height:700px)]:gap-2"
      >
        <span
          className={`font-sans text-xs font-semibold uppercase tracking-[0.3em] sm:text-[13px] ${
            dark ? 'text-royal-ivory [text-shadow:0_1px_8px_rgba(30,6,8,0.85),0_0_2px_rgba(30,6,8,0.6)]' : 'text-halo text-charcoal'
          }`}
        >
          {cue}
        </span>
        {/* On short screens a shorter line, so the cue stays clear of the dates above it */}
        <span className={`relative block h-12 w-px overflow-hidden [@media(max-height:700px)]:h-7 short:hidden ${dark ? 'bg-royal-ivory/30' : 'bg-charcoal/20'}`}>
          <span className="amb-bead absolute left-[-1px] top-0 h-3 w-[3px] rounded-full bg-gradient-to-b from-gold to-saffron" />
        </span>
      </button>
    </motion.div>
  );
}
