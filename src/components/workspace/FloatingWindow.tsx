import { useEffect, type ReactNode } from 'react'
import { motion, useDragControls, useReducedMotion } from 'framer-motion'
import { GripVertical, X } from 'lucide-react'
import { EASE_OUT } from '../../lib/motion'

type FloatingWindowProps = {
  title: string
  subtitle?: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  widthClassName?: string
}

/**
 * The workspace window shell: a translucent, draggable-by-its-chrome panel with
 * a dimmed backdrop. Both the project preview and the project form are built on
 * top of it, so new window types only need to supply a title and body.
 */
export default function FloatingWindow({
  title,
  subtitle,
  onClose,
  children,
  footer,
  widthClassName = 'max-w-4xl',
}: FloatingWindowProps) {
  const reduced = useReducedMotion() ?? false
  const dragControls = useDragControls()

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  return (
    <motion.div
      className="absolute inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0 : 0.28, ease: EASE_OUT }}
    >
      <div
        aria-hidden
        onClick={onClose}
        className="bg-void/70 absolute inset-0 backdrop-blur-[3px]"
      />

      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        drag={!reduced}
        dragListener={false}
        dragControls={dragControls}
        dragMomentum={false}
        dragElastic={0.05}
        initial={{ opacity: 0, scale: 0.96, y: 22 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 12 }}
        transition={{ duration: reduced ? 0 : 0.42, ease: EASE_OUT }}
        className={`glass-panel relative z-10 flex max-h-[90vh] w-full ${widthClassName} flex-col overflow-hidden rounded-2xl`}
      >
        {/* Draggable chrome */}
        <div
          onPointerDown={(event) => dragControls.start(event)}
          className={`flex items-center gap-1.5 border-b border-accent/15 bg-white/[0.035] px-3.5 py-2.5 ${
            reduced ? '' : 'cursor-grab active:cursor-grabbing'
          }`}
        >
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]/80" />
          <GripVertical className="ml-1.5 hidden h-3.5 w-3.5 text-white/25 sm:block" />
          <div className="ml-1 flex min-w-0 flex-col leading-tight">
            <span className="truncate text-[11px] font-semibold tracking-[0.22em] text-white/60 uppercase">
              {title}
            </span>
            {subtitle ? (
              <span className="truncate text-[9px] tracking-[0.24em] text-white/30 uppercase">
                {subtitle}
              </span>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            onPointerDown={(event) => event.stopPropagation()}
            aria-label="Close window"
            className="focus-visible:ring-accent/60 ml-auto grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-accent/25 bg-black/40 text-white/70 outline-none transition-colors duration-300 hover:border-accent/70 hover:bg-accent/20 hover:text-white focus-visible:ring-2"
          >
            <X className="h-3.5 w-3.5" strokeWidth={2.2} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>

        {footer ? (
          <div className="border-t border-accent/15 bg-white/[0.02] px-4 py-3">
            {footer}
          </div>
        ) : null}
      </motion.div>
    </motion.div>
  )
}
