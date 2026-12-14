/**
 * Domain model for FLOAT's dynamic project system.
 * Pure data contracts — no UI, no storage implementation details.
 */

export const PROJECT_CATEGORIES = [
  'Web App',
  'Experiment',
  'Design',
  'Tool',
  'Game',
  'Other',
] as const

export type ProjectCategory = (typeof PROJECT_CATEGORIES)[number]

export type Project = {
  /** Stable unique id, also used as the storage key. */
  id: string
  name: string
  category: string
  description: string
  technologies: string[]
  /** Remote URL or data URL. */
  thumbnail: string
  /** Remote URLs or data URLs. */
  screenshots: string[]
  features: string[]
  githubUrl: string
  liveUrl: string
  featured: boolean
  createdAt: number
  updatedAt: number
}
