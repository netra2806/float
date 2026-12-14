import { useEffect, type CSSProperties } from 'react'
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion'
import BrowserWindow from '../BrowserWindow'

type MotionNumber = ReturnType<typeof useMotionValue<number>>

type FloatWindowConfig = {
  title: string
  tone: 'accent' | 'plain'
  width: number
  rotate: number
  /** Pointer parallax depth in pixels. */
  depth: number
  duration: number
  delay: number
  /** Vertical drift amplitude in pixels. */
  drift: number
  position: CSSProperties
  className?: string
}

const WINDOWS: FloatWindowConfig[] = [
  {
    title: 'sketch.float',
    tone: 'accent',
    width: 250,
    rotate: -7,
    depth: 26,
    duration: 17,
    delay: 0,
    drift: 16,
    position: { top: '9%', left: '5%' },
    className: 'opacity-70 md:opacity-100',
  },
  {
    title: 'notes.md',
    tone: 'plain',
    width: 288,
    rotate: 6,
    depth: 40,
    duration: 21,
    delay: 1.1,
    drift: 20,
    position: { top: '14%', right: '6%' },
    className: 'opacity-70 md:opacity-100',
  },
  {
    title: 'prototype.fig',
    tone: 'accent',
    width: 276,
    rotate: 5,
    depth: 34,
    duration: 19,
    delay: 0.5,
    drift: 18,
    position: { bottom: '13%', left: '8%' },
    className: 'hidden lg:block',
  },
  {
    title: 'render.png',
    tone: 'plain',
    width: 232,
    rotate: -6,
    depth: 22,
    duration: 23,
    delay: 1.7,
    drift: 14,
    position: { bottom: '19%', right: '11%' },
    className: 'opacity-70 md:opacity-100',
  },
  {
    title: 'readme',
    tone: 'plain',
    width: 210,
    rotate: 11,
    depth: 14,
    duration: 27,
    delay: 0.8,
    drift: 12,
    position: { top: '48%', left: '-4%' },
    className: 'hidden xl:block',
  },
  {
    title: 'index.ts',
    tone: 'accent',
    width: 224,
    rotate: -10,
    depth: 20,
    duration: 25,
    delay: 2,
    drift: 16,
    position: { top: '56%', right: '-3%' },
    className: 'hidden xl:block',
  },
]

function Skeleton({ tone }: { tone: FloatWindowConfig['tone'] }) {
  return (
    <div className="space-y-2 p-3">
      <div
        className={`h-2.5 w-1/2 rounded-full ${
          tone === 'accent' ? 'bg-accent/55' : 'bg-white/16'
        }`}
      />
      <div className="h-2 w-full rounded-full bg-white/10" />
      <div className="h-2 w-4/5 rounded-full bg-white/10" />
      <div
        className={`h-2 w-2/3 rounded-full ${
          tone === 'accent' ? 'bg-accent-soft/35' : 'bg-white/10'
        }`}
      />
    </div>
  )
}

type FloatWindowProps = {
  config: FloatWindowConfig
  pointerX: MotionNumber
  pointerY: MotionNumber
  reduced: boolean
}

function FloatWindow({ config, pointerX, pointerY, reduced }: FloatWindowProps) {
  const x = useTransform(pointerX, (value) => value * config.depth)
  const y = useTransform(pointerY, (value) => value * config.depth)

  return (
    <div className={`absolute ${config.className ?? ''}`} style={config.position}>
      <motion.div style={{ x, y }}>
        <motion.div
          style={{ width: config.width, rotate: config.rotate }}
          animate={reduced ? undefined : { y: [0, -config.drift, 0] }}
          transition={
            reduced
              ? undefined
              : {
                  duration: config.duration,
                  delay: config.delay,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }
          }
        >
          <BrowserWindow title={config.title} glow={config.tone === 'accent'}>
            <Skeleton tone={config.tone} />
          </BrowserWindow>
        </motion.div>
      </motion.div>
    </div>
  )
}

/**
 * Decorative layer of translucent browser windows that drift on their own and
 * lean away from the pointer to create depth behind the landing content.
 */
export default function FloatingWindows() {
  const reduced = useReducedMotion() ?? false
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const smoothX = useSpring(pointerX, { stiffness: 55, damping: 18, mass: 0.6 })
  const smoothY = useSpring(pointerY, { stiffness: 55, damping: 18, mass: 0.6 })

  useEffect(() => {
    if (reduced) return

    const handlePointerMove = (event: PointerEvent) => {
      pointerX.set((event.clientX / window.innerWidth - 0.5) * 2)
      pointerY.set((event.clientY / window.innerHeight - 0.5) * 2)
    }

    window.addEventListener('pointermove', handlePointerMove)
    return () => window.removeEventListener('pointermove', handlePointerMove)
  }, [pointerX, pointerY, reduced])

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {WINDOWS.map((config) => (
        <FloatWindow
          key={`${config.title}-${config.duration}`}
          config={config}
          pointerX={smoothX}
          pointerY={smoothY}
          reduced={reduced}
        />
      ))}
    </div>
  )
}
