import { motion } from 'framer-motion'
import { MousePointer2 } from 'lucide-react'
import Backdrop from '../Backdrop'
import ExploreButton from './ExploreButton'
import FloatingWindows from './FloatingWindows'
import {
  EASE_OUT,
  revealContainer,
  revealItem,
  revealLetter,
} from '../../lib/motion'

const TITLE = 'FLOAT'
const TAGLINE = "IDEAS DON'T SIT STILL."
const DESCRIPTION =
  "A little universe of things I've imagined, built and brought to life."

type LandingPageProps = {
  onExplore: () => void
}

export default function LandingPage({ onExplore }: LandingPageProps) {
  return (
    <section className="relative flex h-full w-full items-center justify-center overflow-hidden">
      <Backdrop variant="landing" />
      <FloatingWindows />

      <motion.header
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: EASE_OUT, delay: 0.2 }}
        className="pointer-events-none absolute top-6 left-6 z-20 flex items-center gap-2.5 sm:top-9 sm:left-10"
      >
        <span className="relative grid h-7 w-7 place-items-center rounded-lg border border-white/10 bg-white/[0.05] backdrop-blur-md">
          <span className="animate-pulse-soft absolute inset-0 rounded-lg bg-accent/30 blur-md" />
          <span className="shadow-[0_0_12px_2px_rgba(255,48,48,0.8)] relative h-2 w-2 rounded-[3px] bg-accent" />
        </span>
        <span className="font-display text-[11px] font-semibold uppercase tracking-[0.45em] text-white/60">
          Float
        </span>
      </motion.header>

      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, ease: EASE_OUT, delay: 0.4 }}
        className="pointer-events-none absolute top-6 right-6 z-20 hidden text-[10px] font-medium uppercase tracking-[0.4em] text-white/35 sm:top-9 sm:right-10 sm:block"
      >
        Personal Interactive Showcase
      </motion.span>

      <motion.div
        variants={revealContainer(0.14, 0.3)}
        initial="hidden"
        animate="show"
        className="relative z-10 flex w-full max-w-3xl flex-col items-center px-6 text-center"
      >
        <motion.div variants={revealContainer(0.055, 0)}>
          <motion.h1
            className="font-display text-[clamp(4.25rem,19vw,13.5rem)] leading-[0.82] font-bold tracking-[-0.055em] select-none"
            style={{ filter: 'drop-shadow(0 0 70px rgba(200,16,46,0.35))' }}
          >
            {TITLE.split('').map((letter, index) => (
              <motion.span
                key={`${letter}-${index}`}
                variants={revealLetter}
                className="text-gradient inline-block"
              >
                {letter}
              </motion.span>
            ))}
          </motion.h1>
        </motion.div>

        <motion.div
          variants={revealItem(18, 8)}
          className="mt-7 flex items-center gap-4 sm:mt-9"
        >
          <span className="h-px w-8 bg-gradient-to-r from-transparent to-white/25 sm:w-14" />
          <p className="font-display text-[11px] font-medium uppercase tracking-[0.4em] text-white/70 sm:text-xs sm:tracking-[0.5em]">
            {TAGLINE}
          </p>
          <span className="h-px w-8 bg-gradient-to-l from-transparent to-white/25 sm:w-14" />
        </motion.div>

        <motion.p
          variants={revealItem(18, 8)}
          className="mt-6 max-w-xl text-sm leading-relaxed text-balance text-white/50 sm:text-base"
        >
          {DESCRIPTION}
        </motion.p>

        <motion.div variants={revealItem(20, 8)} className="mt-10 sm:mt-12">
          <ExploreButton onExplore={onExplore} />
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, ease: EASE_OUT, delay: 1.5 }}
        className="pointer-events-none absolute bottom-7 left-1/2 z-20 flex w-full max-w-[92vw] -translate-x-1/2 items-center justify-center gap-2.5 px-4 text-[10px] uppercase tracking-[0.3em] text-white/30 sm:bottom-9"
      >
        <MousePointer2 className="animate-bob text-accent-soft/70 h-3.5 w-3.5 shrink-0" />
        <span className="truncate">
          Move your cursor — the windows drift with you
        </span>
      </motion.div>
    </section>
  )
}
