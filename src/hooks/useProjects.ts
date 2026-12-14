import { useCallback, useEffect, useState } from 'react'
import type { Project } from '../types/project'
import { SEED_PROJECTS } from '../data/projects'
import {
  deleteProject as deleteStoredProject,
  loadProjects,
  replaceProjects,
  saveProject,
} from '../lib/projectStorage'

export type ProjectStore = {
  projects: Project[]
  loading: boolean
  addProject: (project: Project) => void
  updateProject: (project: Project) => void
  removeProject: (id: string) => void
}

/** Featured projects float to the top, then newest first. */
function sortProjects(projects: Project[]): Project[] {
  return [...projects].sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1
    return b.createdAt - a.createdAt
  })
}

/**
 * Loads projects from IndexedDB, seeds the store on first run and exposes the
 * CRUD operations the workspace needs. Every mutation updates React state and
 * persists the single affected record.
 */
export function useProjects(): ProjectStore {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    loadProjects()
      .then((stored) => {
        if (!active) return
        if (stored.length === 0) {
          setProjects(sortProjects(SEED_PROJECTS))
          void replaceProjects(SEED_PROJECTS).catch(() => undefined)
        } else {
          setProjects(sortProjects(stored))
        }
      })
      .catch(() => {
        // IndexedDB blocked (private mode, etc.) — fall back to seed data.
        if (active) setProjects(sortProjects(SEED_PROJECTS))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const addProject = useCallback((project: Project) => {
    setProjects((prev) => sortProjects([...prev, project]))
    void saveProject(project).catch(() => undefined)
  }, [])

  const updateProject = useCallback((project: Project) => {
    setProjects((prev) =>
      sortProjects(prev.map((item) => (item.id === project.id ? project : item))),
    )
    void saveProject(project).catch(() => undefined)
  }, [])

  const removeProject = useCallback((id: string) => {
    setProjects((prev) => prev.filter((item) => item.id !== id))
    void deleteStoredProject(id).catch(() => undefined)
  }, [])

  return { projects, loading, addProject, updateProject, removeProject }
}
