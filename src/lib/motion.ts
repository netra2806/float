import type { MotionProps } from 'framer-motion'

/** Shared animation vocabulary for FLOAT. */

export type Variants = NonNullable<MotionProps['variants']>
export type Transition = NonNullable<MotionProps['transition']>

/** Signature ease-out curve used across the whole experience. */
export const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1]

/** Soft spring for interactive hover / tap feedback. */
export const SPRING_SOFT: Transition = {
  type: 'spring',
  stiffness: 120,
  damping: 18,
  mass: 0.8,
}

/** Parent that sequences its direct motion children. */
export const revealContainer = (
  staggerChildren = 0.12,
  delayChildren = 0.1,
): Variants => ({
  hidden: {},
  show: {
    transition: { staggerChildren, delayChildren },
  },
})

/** Generic fade + rise + de-blur reveal. */
export const revealItem = (distance = 24, blur = 8): Variants => ({
  hidden: { opacity: 0, y: distance, filter: `blur(${blur}px)` },
  show: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.85, ease: EASE_OUT },
  },
})

/** Per-letter reveal used for the FLOAT wordmark. */
export const revealLetter: Variants = {
  hidden: { opacity: 0, y: '0.42em', rotateX: -62, transformPerspective: 800 },
  show: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    transformPerspective: 800,
    transition: { duration: 0.95, ease: EASE_OUT },
  },
}
