import { motion } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { SPRING_SOFT } from '../../lib/motion'

type ExploreButtonProps = {
  onExplore: () => void
}

/**
 * Landing CTA. Gradient pill with ambient glow, a looping sheen sweep and
 * spring-driven hover / tap feedback.
 */
export default function ExploreButton({ onExplore }: ExploreButtonProps) {
  return (
    <motion.button
      type="button"
      onClick={onExplore}
      whileHover={{ scale: 1.035 }}
      whileTap={{ scale: 0.965 }}
      transition={SPRING_SOFT}
      className="group relative inline-flex items-center gap-3 rounded-full px-6 py-3.5 text-white outline-none focus-visible:ring-2 focus-visible:ring-accent-soft focus-visible:ring-offset-2 focus-visible:ring-offset-void sm:px-7 sm:py-4"
    >
      {/* Outer bloom */}
      <span
        aria-hidden
        className="absolute -inset-[3px] rounded-full opacity-45 blur-[10px] transition-opacity duration-500 group-hover:opacity-95"
        style={{
          background:
            'linear-gradient(90deg, rgba(200,16,46,0.75), rgba(255,48,48,0.85), rgba(200,16,46,0.75))',
        }}
      />

      {/* Solid gradient fill */}
      <span
        aria-hidden
        className="absolute inset-0 rounded-full"
        style={{
          background:
            'linear-gradient(140deg, #ff4d4d 0%, #c8102e 55%, #8f0a1f 100%)',
        }}
      />

      {/* Interior highlight */}
      <span
        aria-hidden
        className="absolute inset-0 rounded-full"
        style={{
          background:
            'linear-gradient(180deg, rgba(255,255,255,0.55), rgba(255,255,255,0) 52%)',
        }}
      />

      {/* Slow rotating light streaks */}
      <span aria-hidden className="absolute inset-0 overflow-hidden rounded-full">
        <span
          className="animate-spin-slow absolute top-1/2 left-1/2 aspect-square h-[240%] -translate-x-1/2 -translate-y-1/2 opacity-35"
          style={{
            background:
              'conic-gradient(from 0deg, transparent 0deg, rgba(255,255,255,0.7) 32deg, transparent 84deg, transparent 180deg, rgba(255,255,255,0.5) 214deg, transparent 268deg)',
          }}
        />
      </span>

      {/* Travelling sheen */}
      <span aria-hidden className="absolute inset-0 overflow-hidden rounded-full">
        <span className="animate-sheen absolute inset-y-0 left-0 w-1/3 bg-white/30 blur-md" />
      </span>

      <span className="relative z-10 font-display text-[12px] font-semibold uppercase tracking-[0.18em] sm:text-[13px]">
        Explore Projects
      </span>

      <span className="relative z-10 grid h-6 w-6 place-items-center rounded-full bg-black/25 transition-transform duration-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 sm:h-7 sm:w-7">
        <ArrowUpRight className="h-4 w-4" strokeWidth={2.4} />
      </span>
    </motion.button>
  )
}
