import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FolderPlus, LoaderCircle, Plus } from 'lucide-react'
import type { Project } from '../../types/project'
import { EASE_OUT, SPRING_SOFT } from '../../lib/motion'
import ProjectRing from './ProjectRing'
import ProjectPreview from './ProjectPreview'
import ProjectForm from './ProjectForm'

type ProjectsLayerProps = {
  projects: Project[]
  loading: boolean
  onAdd: (project: Project) => void
  onUpdate: (project: Project) => void
  onRemove: (id: string) => void
}

type FormState = { mode: 'create' } | { mode: 'edit'; project: Project }

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: EASE_OUT }}
      className="glass-panel mx-auto flex max-w-md flex-col items-center gap-3 rounded-2xl px-8 py-12 text-center"
    >
      <span className="bg-accent/15 text-accent-soft grid h-12 w-12 place-items-center rounded-2xl">
        <FolderPlus className="h-6 w-6" strokeWidth={1.8} />
      </span>
      <h3 className="font-display text-sm font-semibold tracking-[0.24em] text-white/70 uppercase">
        No projects yet
      </h3>
      <p className="max-w-xs text-xs leading-relaxed text-white/45">
        Add your first project and it becomes a floating window on this desktop.
      </p>
      <button
        type="button"
        onClick={onCreate}
        className="border-accent/40 bg-black/50 hover:border-accent/80 hover:bg-accent/20 mt-1 inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-[11px] font-semibold tracking-[0.16em] text-white uppercase transition"
      >
        <Plus className="h-4 w-4" strokeWidth={2.2} />
        Add Project
      </button>
    </motion.div>
  )
}

/**
 * Renders one floating window per project and coordinates the preview and
 * add/edit flows on top of the desktop.
 */
export default function ProjectsLayer({
  projects,
  loading,
  onAdd,
  onUpdate,
  onRemove,
}: ProjectsLayerProps) {
  const [previewId, setPreviewId] = useState<string | null>(null)
  const [formState, setFormState] = useState<FormState | null>(null)

  const previewProject = previewId
    ? (projects.find((project) => project.id === previewId) ?? null)
    : null

  const openPreview = (project: Project) => {
    setFormState(null)
    setPreviewId(project.id)
  }

  const openCreateForm = () => {
    setPreviewId(null)
    setFormState({ mode: 'create' })
  }

  const openEditForm = (project: Project) => {
    setPreviewId(null)
    setFormState({ mode: 'edit', project })
  }

  const handleSubmit = (project: Project) => {
    if (formState?.mode === 'edit') {
      onUpdate(project)
    } else {
      onAdd(project)
    }
    setFormState(null)
  }

  const handleDelete = (project: Project) => {
    onRemove(project.id)
    setPreviewId(null)
  }

  return (
    <>
      <div className="absolute inset-x-0 top-[80px] bottom-4 z-20 px-4 sm:top-[100px] sm:bottom-6 sm:px-8">
        <div className="relative mx-auto flex h-full min-h-0 w-full max-w-6xl flex-col">
          <motion.button
            type="button"
            onClick={openCreateForm}
            whileHover={{ y: -2, scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            transition={SPRING_SOFT}
            className="border-accent/40 bg-black/50 hover:border-accent/80 hover:bg-accent/20 focus-visible:ring-accent/60 absolute -top-1 right-0 z-30 inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-[11px] font-semibold tracking-[0.16em] text-white uppercase outline-none backdrop-blur-md transition-colors duration-300 focus-visible:ring-2"
          >
            <Plus className="h-4 w-4" strokeWidth={2.2} />
            New Project
          </motion.button>

          {loading ? (
            <div className="flex flex-1 items-center justify-center text-white/30">
              <LoaderCircle className="h-6 w-6 animate-spin" />
            </div>
          ) : projects.length === 0 ? (
            <div className="flex flex-1 items-center justify-center">
              <EmptyState onCreate={openCreateForm} />
            </div>
          ) : (
            <ProjectRing projects={projects} onOpen={openPreview} />
          )}
        </div>
      </div>

      <AnimatePresence>
        {previewProject ? (
          <ProjectPreview
            key={previewProject.id}
            project={previewProject}
            onClose={() => setPreviewId(null)}
            onEdit={openEditForm}
            onDelete={handleDelete}
          />
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {formState ? (
          <ProjectForm
            key="project-form"
            project={formState.mode === 'edit' ? formState.project : undefined}
            onSubmit={handleSubmit}
            onCancel={() => setFormState(null)}
          />
        ) : null}
      </AnimatePresence>
    </>
  )
}
