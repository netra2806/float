import { useMemo, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Check,
  Code,
  ExternalLink,
  ImageOff,
  Pencil,
  Star,
  Trash,
  type LucideIcon,
} from 'lucide-react'
import type { Project } from '../../types/project'
import FloatingWindow from './FloatingWindow'

type ProjectPreviewProps = {
  project: Project
  onClose: () => void
  onEdit: (project: Project) => void
  onDelete: (project: Project) => void
}

type PreviewLink = {
  label: string
  href: string
  icon: LucideIcon
}

/** Detailed preview window opened by clicking a project window. */
export default function ProjectPreview({
  project,
  onClose,
  onEdit,
  onDelete,
}: ProjectPreviewProps) {
  const gallery = useMemo(() => {
    const shots = project.screenshots.filter(Boolean)
    if (shots.length > 0) return shots
    return project.thumbnail ? [project.thumbnail] : []
  }, [project.thumbnail, project.screenshots])

  const [active, setActive] = useState(0)
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  const activeIndex = gallery.length === 0 ? 0 : Math.min(active, gallery.length - 1)
  const currentShot = gallery[activeIndex]
  const canCycle = gallery.length > 1

  const go = (delta: number) => {
    if (!canCycle) return
    setActive((prev) => (prev + delta + gallery.length) % gallery.length)
  }

  const links: PreviewLink[] = []
  if (project.githubUrl) {
    links.push({ label: 'GitHub', href: project.githubUrl, icon: Code })
  }
  if (project.liveUrl) {
    links.push({ label: 'Live Demo', href: project.liveUrl, icon: ExternalLink })
  }

  return (
    <FloatingWindow
      title={project.name}
      subtitle={project.category}
      onClose={onClose}
      widthClassName="max-w-4xl"
      footer={
        confirmingDelete ? (
          <div className="flex w-full items-center justify-between gap-3">
            <span className="text-[12px] text-white/70">
              Delete &ldquo;{project.name}&rdquo; permanently?
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmingDelete(false)}
                className="rounded-xl border border-accent/20 bg-black/40 px-3.5 py-2 text-[12px] font-medium text-white/70 transition hover:border-accent/50 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => onDelete(project)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/40 bg-rose-500/20 px-3.5 py-2 text-[12px] font-semibold text-rose-100 transition hover:bg-rose-500/30"
              >
                <Trash className="h-3.5 w-3.5" strokeWidth={2} />
                Delete
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setConfirmingDelete(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-[12px] font-medium text-rose-200 transition hover:bg-rose-500/20"
            >
              <Trash className="h-3.5 w-3.5" strokeWidth={2} />
              Delete
            </button>
            <button
              type="button"
              onClick={() => onEdit(project)}
              className="border-accent/50 bg-black/40 hover:border-accent/80 hover:bg-accent/20 inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-[12px] font-semibold text-white transition"
            >
              <Pencil className="h-3.5 w-3.5" strokeWidth={2} />
              Edit project
            </button>
          </div>
        )
      }
    >
      <div className="p-4 sm:p-5">
        {/* Gallery */}
        <div className="bg-surface relative overflow-hidden rounded-xl border border-accent/15">
          <div className="relative aspect-[16/10] w-full">
            {currentShot ? (
              <img
                src={currentShot}
                alt={`${project.name} screenshot`}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="grid h-full w-full place-items-center text-white/20">
                <ImageOff className="h-9 w-9" strokeWidth={1.5} />
              </div>
            )}

            {project.featured ? (
              <span className="border-accent/40 bg-accent/20 text-accent-soft absolute top-3 left-3 inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[9px] font-semibold tracking-[0.18em] uppercase backdrop-blur-md">
                <Star className="h-3 w-3 fill-current" strokeWidth={0} />
                Featured
              </span>
            ) : null}

            {canCycle ? (
              <>
                <button
                  type="button"
                  aria-label="Previous screenshot"
                  onClick={() => go(-1)}
                  className="bg-void/60 hover:bg-void/85 absolute top-1/2 left-3 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-accent/25 text-white/80 backdrop-blur-md transition hover:text-white"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next screenshot"
                  onClick={() => go(1)}
                  className="bg-void/60 hover:bg-void/85 absolute top-1/2 right-3 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-accent/25 text-white/80 backdrop-blur-md transition hover:text-white"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <span className="bg-void/60 absolute right-3 bottom-3 rounded-full border border-accent/25 px-2 py-0.5 text-[10px] text-white/70 backdrop-blur-md">
                  {activeIndex + 1} / {gallery.length}
                </span>
              </>
            ) : null}
          </div>

          {canCycle ? (
            <div className="flex gap-2 overflow-x-auto border-t border-accent/15 p-2.5">
              {gallery.map((shot, index) => (
                <button
                  key={`${shot.slice(0, 32)}-${index}`}
                  type="button"
                  onClick={() => setActive(index)}
                  aria-label={`View screenshot ${index + 1}`}
                  className={`relative h-12 w-20 shrink-0 overflow-hidden rounded-md border transition ${
                    index === activeIndex
                      ? 'border-accent/70'
                      : 'border-accent/15 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={shot} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Details */}
        <div className="mt-5 grid gap-5 md:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="text-sm leading-relaxed text-white/65">{project.description}</p>

            {project.features.length > 0 ? (
              <div className="mt-5">
                <h3 className="text-[10px] font-semibold tracking-[0.28em] text-white/35 uppercase">
                  Features
                </h3>
                <ul className="mt-2.5 space-y-1.5">
                  {project.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2 text-[13px] text-white/65"
                    >
                      <Check
                        className="text-accent-soft mt-0.5 h-3.5 w-3.5 shrink-0"
                        strokeWidth={2.6}
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>

          <div className="space-y-5">
            {project.technologies.length > 0 ? (
              <div>
                <h3 className="text-[10px] font-semibold tracking-[0.28em] text-white/35 uppercase">
                  Technologies
                </h3>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md border border-accent/15 bg-white/[0.04] px-2 py-1 text-[11px] text-white/60"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}

            {links.length > 0 ? (
              <div>
                <h3 className="text-[10px] font-semibold tracking-[0.28em] text-white/35 uppercase">
                  Links
                </h3>
                <div className="mt-2.5 flex flex-col gap-2">
                  {links.map(({ label, href, icon: Icon }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      className="group hover:border-accent/50 hover:bg-accent/15 flex items-center gap-2 rounded-xl border border-accent/20 bg-white/[0.04] px-3 py-2.5 text-[13px] text-white/70 transition hover:text-white"
                    >
                      <Icon className="h-4 w-4" strokeWidth={1.9} />
                      <span>{label}</span>
                      <ExternalLink className="ml-auto h-3.5 w-3.5 opacity-50 transition group-hover:opacity-100" />
                    </a>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </FloatingWindow>
  )
}
