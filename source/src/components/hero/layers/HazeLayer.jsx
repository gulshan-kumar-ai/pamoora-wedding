import { motion } from 'framer-motion';

/**
 * Golden-hour atmosphere between the palace and the courtyard:
 * - a faint warm "veil" over the upper scene (fades as you scroll in): light, not a white wash,
 *   so the stone keeps its colour and depth,
 * - a band of golden light hugging the foot of the palace, where the lamps and the doorway glow,
 * - slow drifting haze either side.
 */
export default function HazeLayer({ veilStyle, style }) {
  return (
    <motion.div className="pointer-events-none absolute inset-0" style={style} aria-hidden="true">
      <motion.div
        className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,238,208,0.08)_0%,rgba(255,236,204,0.05)_50%,rgba(255,236,204,0)_72%)]"
        style={veilStyle}
      />
      {/* Golden light at the palace's foot (radial gradients instead of CSS blur filters for fast scroll compositing) */}
      <div
        className="absolute inset-x-[-10%] animate-drift bg-[radial-gradient(ellipse_at_center,rgba(255,222,160,0.34)_0%,rgba(255,226,170,0.14)_44%,rgba(255,226,170,0)_72%)]"
        style={{ top: 'calc(100% - var(--u) * 330)', height: 'calc(var(--u) * 170)' }}
      />
      <div
        className="absolute left-[-15%] w-[70%] animate-drift-slow rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,236,206,0.3)_0%,rgba(255,236,206,0.12)_45%,rgba(255,236,206,0)_72%)]"
        style={{ top: 'calc(100% - var(--u) * 300)', height: 'calc(var(--u) * 110)' }}
      />
      <div
        className="absolute right-[-15%] w-[66%] animate-drift rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,232,198,0.28)_0%,rgba(255,232,198,0.1)_45%,rgba(255,232,198,0)_72%)]"
        style={{ top: 'calc(100% - var(--u) * 290)', height: 'calc(var(--u) * 104)' }}
      />
    </motion.div>
  );
}
