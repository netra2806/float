import { motion } from 'framer-motion'
import { ArrowLeft, type LucideIcon } from 'lucide-react'
import { EASE_OUT, SPRING_SOFT } from '../../lib/motion'

type ToolbarButtonProps = {
  icon: LucideIcon
  label: string
  onClick?: () => void
}

function ToolbarButton({ icon: Icon, label, onClick }: ToolbarButtonProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -2, scale: 1.06 }}
      whileTap={{ scale: 0.94 }}
      transition={SPRING_SOFT}
      aria-label={label}
      className="group focus-visible:ring-accent/60 relative grid h-9 w-9 place-items-center rounded-xl border border-accent/25 bg-black/40 text-white/70 outline-none transition-colors duration-300 hover:border-accent/70 hover:bg-accent/15 hover:text-white focus-visible:ring-2"
    >
      <Icon className="h-4 w-4" strokeWidth={1.9} />
      <span className="bg-void/90 pointer-events-none absolute top-[calc(100%+12px)] right-0 rounded-lg border border-accent/20 px-2.5 py-1 text-[10px] font-medium whitespace-nowrap tracking-[0.18em] text-white/70 uppercase opacity-0 backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100">
        {label}
      </span>
    </motion.button>
  )
}

type TopBarProps = {
  onExit: () => void
}

/** Desktop chrome: FLOAT identity top-left, minimal toolbar top-right. */
export default function TopBar({ onExit }: TopBarProps) {
  return (
    <motion.header
      initial={{ opacity: 0, y: -14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, ease: EASE_OUT, delay: 0.15 }}
      className="absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-4 p-4 sm:p-6"
    >
      <div className="flex items-center gap-3">
        <span className="glass relative grid h-9 w-9 place-items-center rounded-xl">
          <span className="animate-pulse-soft absolute inset-0 rounded-xl bg-accent/25 blur-md" />
          <span className="shadow-[0_0_14px_3px_rgba(255,48,48,0.8)] relative h-2.5 w-2.5 rounded-[4px] bg-accent" />
        </span>
        <div className="flex flex-col leading-tight">
          <span className="font-display text-[13px] font-semibold tracking-[0.42em] text-white/80 uppercase">
            Float
          </span>
          <span className="text-[9px] tracking-[0.28em] text-white/30 uppercase">
            Workspace
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="glass-panel flex items-center gap-1.5 rounded-2xl px-1.5 py-1.5">
          <ToolbarButton icon={ArrowLeft} label="Back to landing" onClick={onExit} />
        </div>
      </div>
    </motion.header>
  )
}
