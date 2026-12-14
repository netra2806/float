import Backdrop from '../Backdrop'
import ProjectsLayer from './ProjectsLayer'
import TopBar from './TopBar'
import { useProjects } from '../../hooks/useProjects'

type WorkspaceProps = {
  onExit: () => void
}

/**
 * Full-screen desktop environment. Projects are loaded from IndexedDB and each
 * one is rendered as a floating window by ProjectsLayer.
 */
export default function Workspace({ onExit }: WorkspaceProps) {
  const { projects, loading, addProject, updateProject, removeProject } = useProjects()

  return (
    <section className="relative h-full w-full overflow-hidden">
      <Backdrop variant="workspace" />

      {/* Wallpaper wordmark */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <span className="font-display text-[clamp(6rem,26vw,22rem)] leading-none font-bold tracking-[-0.06em] text-white/[0.022] select-none">
          FLOAT
        </span>
      </div>

      <TopBar onExit={onExit} />
      <ProjectsLayer
        projects={projects}
        loading={loading}
        onAdd={addProject}
        onUpdate={updateProject}
        onRemove={removeProject}
      />
    </section>
  )
}
