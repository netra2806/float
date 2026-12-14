import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, PointerEvent as ReactPointerEvent, KeyboardEvent as ReactKeyboardEvent } from 'react'
import type { Project } from '../../types/project'

/**
 * PROJECT RING
 * ------------
 * A dependency-free CSS-3D ring of project cards.
 *
 * No 3D library is used: cards are placed with plain `rotateY() translateZ()`
 * transforms inside a `transform-style: preserve-3d` ring, and the ring's
 * rotation/tilt are written straight to the DOM every frame with
 * `requestAnimationFrame`. Cards are never given `opacity` (that would flatten
 * the 3D context) — depth is expressed with `filter: brightness()` on the card
 * faces instead.
 */

/* ── Tuning ──────────────────────────────────────────────────────────────── */
const CARD_RATIO = 0.62 // card width as a fraction of the stage width
const CARD_MIN = 200
const CARD_MAX = 250
const CARD_ASPECT = 1.3 // height = width * 1.3
const TILT_MIN = -6
const TILT_MAX = 26
const TILT_DEFAULT = 12
const AUTO_SPEED = 8 // degrees per second
const SPIN_PER_PX = 0.32 // degrees of ring spin per dragged pixel
const TILT_PER_PX = 0.22 // degrees of tilt per dragged pixel
const FRICTION = 0.94 // per-frame velocity retention
const CLICK_SLOP = 6 // px of movement still counted as a click
const SETTLE = 0.14 // easing factor when snapping / moving to a card

/** Three generated red patterns, cycled across the cards. */
const PATTERNS = [
  'conic-gradient(from 210deg at 32% 22%, #ff2433, #6e0a14 42%, #1d0d10 72%, #ff6a3d)',
  'radial-gradient(circle at 72% 26%, #ff6a3d, #ff2433 34%, #6e0a14 64%, #12070a)',
  'repeating-linear-gradient(135deg, #ff2433 0 10px, #6e0a14 10px 20px, #1d0d10 20px 30px)',
]

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max)

const pad2 = (value: number) => String(value).padStart(2, '0')

/** First sentence of a description — used as the card's one-line summary. */
function firstSentence(text: string): string {
  const trimmed = text.trim()
  const stop = trimmed.indexOf('. ')
  return stop === -1 ? trimmed : `${trimmed.slice(0, stop + 1)}`
}

/** P-01 style display id, derived from the card's position. */
const displayId = (index: number) => `P-${pad2(index + 1)}`

type ProjectRingProps = {
  projects: Project[]
  /** Opens the full project preview (screenshots, links, edit/delete). */
  onOpen: (project: Project) => void
}

export default function ProjectRing({ projects, onOpen }: ProjectRingProps) {
  const count = projects.length

  const [activeIndex, setActiveIndex] = useState(0)
  const [autoSpin, setAutoSpin] = useState(true)
  const [reduced, setReduced] = useState(false)
  const [size, setSize] = useState({ cardW: 220, cardH: 286, radius: 260 })

  const stageRef = useRef<HTMLDivElement | null>(null)
  const ringRef = useRef<HTMLDivElement | null>(null)
  const faceRefs = useRef<(HTMLDivElement | null)[]>([])
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([])
  const sizeRef = useRef(size)

  /* Animation state lives in refs so the rAF loop never re-subscribes. */
  const rotRef = useRef(0)
  const velRef = useRef(0)
  const tiltRef = useRef(TILT_DEFAULT)
  const targetRef = useRef<number | null>(null)
  const draggingRef = useRef(false)
  const movedRef = useRef(0)
  const lastRef = useRef({ x: 0, y: 0, t: 0 })
  const autoRef = useRef(true)
  const countRef = useRef(count)
  const activeRef = useRef(0)
  const rafRef = useRef(0)
  const lastTsRef = useRef(0)

  useEffect(() => {
    autoRef.current = autoSpin
  }, [autoSpin])

  useEffect(() => {
    countRef.current = Math.max(count, 1)
  }, [count])

  useEffect(() => {
    sizeRef.current = size
  }, [size])

  useEffect(() => {
    if (activeIndex !== 0 && activeIndex >= count) setActiveIndex(0)
  }, [count, activeIndex])

  /* Respect prefers-reduced-motion: no auto-spin, no flicker, no floor motion. */
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const apply = () => {
      const isReduced = query.matches
      setReduced(isReduced)
      if (isReduced) {
        setAutoSpin(false)
        autoRef.current = false
      }
    }
    apply()
    query.addEventListener('change', apply)
    return () => query.removeEventListener('change', apply)
  }, [])

  /* Measure the stage and derive the ring geometry. */
  useEffect(() => {
    const el = stageRef.current
    if (!el) return

    const measure = () => {
      const width = el.clientWidth
      if (!width) return
      const cardW = clamp(width * CARD_RATIO, CARD_MIN, CARD_MAX)
      const cardH = cardW * CARD_ASPECT
      const n = Math.max(count, 3)
      const radius = cardW / 2 / Math.tan(Math.PI / n) + 34
      setSize({ cardW, cardH, radius })
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [count])

  /* Write the frame: ring transform + per-card brightness/glow. */
  const applyFrame = useCallback(() => {
    const n = Math.max(countRef.current, 1)
    const angleStep = 360 / n
    const rot = rotRef.current

    const ring = ringRef.current
    if (ring) {
      ring.style.transform = `translateZ(${-sizeRef.current.radius}px) rotateX(${-tiltRef.current}deg) rotateY(${rot}deg)`
    }

    for (let i = 0; i < n; i += 1) {
      const worldAngle = i * angleStep + rot
      const cos = Math.cos((worldAngle * Math.PI) / 180)
      const brightness = 0.3 + 0.7 * ((cos + 1) / 2)

      const face = faceRefs.current[i]
      if (face) face.style.filter = `brightness(${brightness.toFixed(3)})`

      const card = cardRefs.current[i]
      if (card) card.classList.toggle('is-front', cos > 0.988)
    }

    const nextActive = ((Math.round(-rot / angleStep) % n) + n) % n
    if (nextActive !== activeRef.current) {
      activeRef.current = nextActive
      setActiveIndex(nextActive)
    }
  }, [])

  /* The animation loop: inertia → snap, or continuous auto-spin. */
  useEffect(() => {
    const tick = (timestamp: number) => {
      if (!lastTsRef.current) lastTsRef.current = timestamp
      const dt = Math.min(timestamp - lastTsRef.current, 48)
      lastTsRef.current = timestamp

      const n = Math.max(countRef.current, 1)
      const angleStep = 360 / n

      if (!draggingRef.current) {
        if (targetRef.current !== null) {
          const delta = targetRef.current - rotRef.current
          if (Math.abs(delta) < 0.15) {
            rotRef.current = targetRef.current
            targetRef.current = null
            velRef.current = 0
          } else {
            rotRef.current += delta * SETTLE
          }
        } else if (Math.abs(velRef.current) > 0.02) {
          rotRef.current += (velRef.current * dt) / 1000
          velRef.current *= Math.pow(FRICTION, dt / 16.67)
          if (Math.abs(velRef.current) <= 0.02) velRef.current = 0
        } else if (autoRef.current) {
          rotRef.current += (AUTO_SPEED * dt) / 1000
        } else {
          // Auto-spin off and inertia spent → snap to the nearest card.
          const snapped = Math.round(rotRef.current / angleStep) * angleStep
          const delta = snapped - rotRef.current
          if (Math.abs(delta) > 0.05) rotRef.current += delta * SETTLE
          else rotRef.current = snapped
        }
      }

      applyFrame()
      rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [applyFrame])

  /* Rotate a chosen card to the front along the shortest path. */
  const goTo = useCallback((index: number) => {
    const n = Math.max(countRef.current, 1)
    const next = ((index % n) + n) % n
    const angleStep = 360 / n
    const desired = -next * angleStep
    const turns = Math.round((rotRef.current - desired) / 360)
    targetRef.current = desired + 360 * turns
    velRef.current = 0
    autoRef.current = false
    setAutoSpin(false)
  }, [])

  const nudge = useCallback(
    (direction: number) => goTo(activeRef.current + direction),
    [goTo],
  )

  const toggleAutoSpin = useCallback(() => {
    const next = !autoRef.current
    autoRef.current = next
    setAutoSpin(next)
    if (next) {
      targetRef.current = null
      velRef.current = 0
    }
  }, [])

  /* Mouse wheel / trackpad spin. */
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      targetRef.current = null
      velRef.current = 0
      rotRef.current += (event.deltaY + event.deltaX) * 0.06
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    draggingRef.current = true
    movedRef.current = 0
    targetRef.current = null
    velRef.current = 0
    lastRef.current = { x: event.clientX, y: event.clientY, t: performance.now() }
    event.currentTarget.setPointerCapture?.(event.pointerId)
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return
    const dx = event.clientX - lastRef.current.x
    const dy = event.clientY - lastRef.current.y
    const now = performance.now()
    const elapsed = Math.max(now - lastRef.current.t, 1)
    movedRef.current += Math.abs(dx) + Math.abs(dy)
    lastRef.current = { x: event.clientX, y: event.clientY, t: now }

    rotRef.current += dx * SPIN_PER_PX
    tiltRef.current = clamp(tiltRef.current + dy * TILT_PER_PX, TILT_MIN, TILT_MAX)
    velRef.current = (dx * SPIN_PER_PX) / (elapsed / 1000)
  }

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return
    draggingRef.current = false
    event.currentTarget.releasePointerCapture?.(event.pointerId)

    if (movedRef.current < CLICK_SLOP) {
      velRef.current = 0
      const target = (event.target as HTMLElement).closest<HTMLElement>('.ring-card')
      const raw = target?.dataset.index
      if (raw !== undefined) {
        const index = Number(raw)
        if (index === activeRef.current) onOpen(projects[index])
        else goTo(index)
      }
    }
  }

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      nudge(-1)
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      nudge(1)
    }
  }

  const active = projects[activeIndex] ?? projects[0]
  const angleStep = 360 / Math.max(count, 1)
  const sectionStyle = {
    '--card-w': `${size.cardW}px`,
    '--card-h': `${size.cardH}px`,
    '--ring-radius': `${size.radius}px`,
  } as CSSProperties

  return (
    <section
      className={`ring-section${reduced ? ' is-reduced' : ''}`}
      style={sectionStyle}
      aria-label="Project ring"
    >
      <div className="ring-section__glow" aria-hidden="true" />
      <div className="ring-floor" aria-hidden="true" />
      <div className="ring-section__scanlines" aria-hidden="true" />

      <h2 className="ring-title glitch-flicker">Selected Work</h2>

      <div
        ref={stageRef}
        className="ring-stage"
        tabIndex={0}
        role="group"
        aria-roledescription="3D project ring"
        aria-label="Rotate through projects"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onKeyDown={onKeyDown}
      >
        <div className="ring" ref={ringRef}>
          {projects.map((project, index) => {
            const status = project.category
            return (
              <button
                key={project.id}
                type="button"
                className="ring-card"
                data-index={index}
                ref={(el) => {
                  cardRefs.current[index] = el
                }}
                style={{
                  transform: `rotateY(${index * angleStep}deg) translateZ(${size.radius}px)`,
                }}
                aria-label={
                  index === activeIndex
                    ? `Open ${project.name} details`
                    : `Bring ${project.name} to the front`
                }
              >
                <div
                  className="ring-face ring-face--front ring-card__front"
                  ref={(el) => {
                    faceRefs.current[index] = el
                  }}
                >
                  <div className="ring-card__top">
                    <span className="ring-card__id">{displayId(index)}</span>
                    <span className="ring-pill ring-pill--sm">{status}</span>
                  </div>
                  <div
                    className="ring-card__pattern"
                    style={{ backgroundImage: PATTERNS[index % PATTERNS.length] }}
                  />
                  <div className="ring-card__body">
                    <span className="ring-card__name">{project.name}</span>
                    <span className="ring-card__summary">{firstSentence(project.description)}</span>
                  </div>
                </div>

                <div className="ring-face ring-face--back ring-card__back" aria-hidden="true">
                  <span className="ring-card__back-id">{displayId(index)}</span>
                </div>
              </button>
            )
          })}
        </div>

        <button
          type="button"
          className="ring-nav ring-nav--prev"
          aria-label="Previous project"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={() => nudge(-1)}
        >
          <span aria-hidden="true">‹</span>
        </button>
        <button
          type="button"
          className="ring-nav ring-nav--next"
          aria-label="Next project"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={() => nudge(1)}
        >
          <span aria-hidden="true">›</span>
        </button>
      </div>

      <div className="ring-controls">
        <button
          type="button"
          className="ring-btn"
          aria-pressed={autoSpin}
          onClick={toggleAutoSpin}
        >
          <span className="ring-btn__dot" aria-hidden="true" />
          {autoSpin ? 'Auto-spin on' : 'Auto-spin off'}
        </button>

        <div className="ring-dots" role="group" aria-label="Jump to project">
          {projects.map((project, index) => (
            <button
              key={project.id}
              type="button"
              className={`ring-dot${index === activeIndex ? ' is-active' : ''}`}
              aria-label={`Go to ${project.name}`}
              aria-current={index === activeIndex}
              onClick={() => goTo(index)}
            />
          ))}
        </div>
      </div>

      {active ? (
        <div className="ring-panel" aria-live="polite">
          <div className="ring-panel__head">
            <span className="ring-panel__id">{displayId(activeIndex)}</span>
            <h3 className="ring-panel__name">{active.name}</h3>
          </div>
          <p className="ring-panel__desc">{active.description}</p>
          <dl className="ring-panel__meta">
            <div>
              <dt>Status</dt>
              <dd>{active.category}</dd>
            </div>
            <div>
              <dt>Year</dt>
              <dd>{new Date(active.createdAt).getFullYear()}</dd>
            </div>
            <div>
              <dt>Stack</dt>
              <dd>{active.technologies.join(' · ')}</dd>
            </div>
          </dl>
          <div className="ring-panel__actions">
            <button type="button" className="ring-btn ring-btn--solid" onClick={() => onOpen(active)}>
              Open project
            </button>
            {active.liveUrl ? (
              <a className="ring-btn" href={active.liveUrl} target="_blank" rel="noopener noreferrer">
                Live demo
              </a>
            ) : null}
            {active.githubUrl ? (
              <a className="ring-btn" href={active.githubUrl} target="_blank" rel="noopener noreferrer">
                Source
              </a>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  )
}
