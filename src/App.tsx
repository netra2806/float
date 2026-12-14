import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import LandingPage from './components/landing/LandingPage'
import Workspace from './components/workspace/Workspace'
import { EASE_OUT } from './lib/motion'

type Experience = 'landing' | 'workspace'

export default function App() {
  const [experience, setExperience] = useState<Experience>('landing')
  const reduced = useReducedMotion() ?? false

  return (
    <main className="relative h-full w-full overflow-hidden bg-void font-sans text-ink">
      <AnimatePresence mode="wait" initial={false}>
        {experience === 'landing' ? (
          <motion.div
            key="landing"
            className="absolute inset-0"
            exit={{ opacity: 0, scale: 1.05, filter: 'blur(16px)' }}
            transition={
              reduced ? { duration: 0 } : { duration: 0.75, ease: EASE_OUT }
            }
          >
            <LandingPage onExplore={() => setExperience('workspace')} />
          </motion.div>
        ) : (
          <motion.div
            key="workspace"
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 0.97, filter: 'blur(16px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            transition={
              reduced ? { duration: 0 } : { duration: 0.85, ease: EASE_OUT }
            }
          >
            <Workspace onExit={() => setExperience('landing')} />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}
