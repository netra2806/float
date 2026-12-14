import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { ImagePlus, LoaderCircle, Save, Upload, X } from 'lucide-react'
import type { Project } from '../../types/project'
import { PROJECT_CATEGORIES } from '../../types/project'
import {
  emptyFormValues,
  formValuesToProject,
  projectToFormValues,
  validateProjectForm,
  type ProjectFormErrors,
  type ProjectFormValues,
} from '../../lib/projectUtils'
import { imageFileToDataUrl } from '../../lib/imageFile'
import FloatingWindow from './FloatingWindow'

const FORM_ID = 'project-form'

const inputClass =
  'w-full rounded-xl border border-accent/20 bg-black/30 px-3 py-2.5 text-sm text-white/90 outline-none transition-colors duration-200 placeholder:text-white/25 focus:border-accent/60 focus:bg-accent/[0.06]'

const ghostButtonClass =
  'focus-visible:ring-accent/60 inline-flex items-center gap-1.5 rounded-xl border border-accent/20 bg-black/40 px-3 py-2 text-[11px] font-medium text-white/65 outline-none transition-colors duration-200 hover:border-accent/60 hover:bg-accent/15 hover:text-white focus-visible:ring-2'

type ProjectFormProps = {
  project?: Project
  onSubmit: (project: Project) => void
  onCancel: () => void
}

type FieldProps = {
  label: string
  htmlFor: string
  error?: string
  hint?: string
  children: ReactNode
}

function Field({ label, htmlFor, error, hint, children }: FieldProps) {
  return (
    <label htmlFor={htmlFor} className="block">
      <span className="mb-1.5 flex items-center justify-between gap-2">
        <span className="text-[10px] font-semibold tracking-[0.24em] text-white/40 uppercase">
          {label}
        </span>
        {hint ? <span className="text-[10px] text-white/25">{hint}</span> : null}
      </span>
      {children}
      {error ? <span className="mt-1.5 block text-[11px] text-rose-300">{error}</span> : null}
    </label>
  )
}

/** Add / edit interface for projects. Validates input and persists via onSubmit. */
export default function ProjectForm({ project, onSubmit, onCancel }: ProjectFormProps) {
  const isEditing = Boolean(project)
  const [values, setValues] = useState<ProjectFormValues>(() =>
    project ? projectToFormValues(project) : emptyFormValues(),
  )
  const [errors, setErrors] = useState<ProjectFormErrors>({})
  const [busy, setBusy] = useState(false)

  const thumbnailInput = useRef<HTMLInputElement>(null)
  const screenshotsInput = useRef<HTMLInputElement>(null)

  const patch = (partial: Partial<ProjectFormValues>) => {
    setValues((prev) => ({ ...prev, ...partial }))
    setErrors((prev) => {
      const next = { ...prev }
      for (const key of Object.keys(partial) as (keyof ProjectFormValues)[]) {
        next[key] = undefined
      }
      return next
    })
  }

  const handleThumbnail = async (files: FileList | null) => {
    const file = files?.[0]
    if (!file) return
    setBusy(true)
    try {
      patch({ thumbnail: await imageFileToDataUrl(file) })
    } finally {
      setBusy(false)
    }
  }

  const handleScreenshots = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    setBusy(true)
    try {
      const dataUrls = await Promise.all(Array.from(files).map(imageFileToDataUrl))
      setValues((prev) => ({ ...prev, screenshots: [...prev.screenshots, ...dataUrls] }))
    } finally {
      setBusy(false)
    }
  }

  const removeScreenshot = (index: number) => {
    setValues((prev) => ({
      ...prev,
      screenshots: prev.screenshots.filter((_, i) => i !== index),
    }))
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const nextErrors = validateProjectForm(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return
    onSubmit(formValuesToProject(values, project))
  }

  return (
    <FloatingWindow
      title={isEditing ? 'Edit Project' : 'New Project'}
      subtitle={isEditing ? project?.name : 'Add to the workspace'}
      onClose={onCancel}
      widthClassName="max-w-3xl"
      footer={
        <div className="flex items-center justify-end gap-2">
          <button type="button" onClick={onCancel} className={ghostButtonClass}>
            Cancel
          </button>
          <button
            type="submit"
            form={FORM_ID}
            disabled={busy}
            className="border-accent/60 bg-accent/70 hover:bg-accent focus-visible:ring-accent/60 inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-[12px] font-semibold text-white outline-none transition-colors duration-200 focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {busy ? (
              <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Save className="h-3.5 w-3.5" strokeWidth={2} />
            )}
            {isEditing ? 'Save changes' : 'Add project'}
          </button>
        </div>
      }
    >
      <form
        id={FORM_ID}
        noValidate
        onSubmit={handleSubmit}
        className="space-y-4 p-4 sm:p-5"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" htmlFor="project-name" error={errors.name}>
            <input
              id="project-name"
              type="text"
              value={values.name}
              onChange={(event) => patch({ name: event.target.value })}
              placeholder="My cool project"
              className={inputClass}
            />
          </Field>

          <Field label="Category" htmlFor="project-category" error={errors.category}>
            <select
              id="project-category"
              value={values.category}
              onChange={(event) => patch({ category: event.target.value })}
              className={inputClass}
            >
              {PROJECT_CATEGORIES.map((category) => (
                <option key={category} value={category} className="bg-surface text-white">
                  {category}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <Field label="Description" htmlFor="project-description" error={errors.description}>
          <textarea
            id="project-description"
            rows={3}
            value={values.description}
            onChange={(event) => patch({ description: event.target.value })}
            placeholder="What is it and why does it exist?"
            className={`${inputClass} resize-y`}
          />
        </Field>

        <Field
          label="Technologies"
          htmlFor="project-technologies"
          hint="Comma separated"
          error={errors.technologies}
        >
          <input
            id="project-technologies"
            type="text"
            value={values.technologies}
            onChange={(event) => patch({ technologies: event.target.value })}
            placeholder="React, TypeScript, Tailwind CSS"
            className={inputClass}
          />
        </Field>

        <Field
          label="Features"
          htmlFor="project-features"
          hint="One per line"
        >
          <textarea
            id="project-features"
            rows={4}
            value={values.features}
            onChange={(event) => patch({ features: event.target.value })}
            placeholder={'Real-time collaboration\nOffline support'}
            className={`${inputClass} resize-y`}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="GitHub URL" htmlFor="project-github" error={errors.githubUrl}>
            <input
              id="project-github"
              type="url"
              value={values.githubUrl}
              onChange={(event) => patch({ githubUrl: event.target.value })}
              placeholder="https://github.com/you/project"
              className={inputClass}
            />
          </Field>

          <Field label="Live Demo URL" htmlFor="project-live" error={errors.liveUrl}>
            <input
              id="project-live"
              type="url"
              value={values.liveUrl}
              onChange={(event) => patch({ liveUrl: event.target.value })}
              placeholder="https://project.example.com"
              className={inputClass}
            />
          </Field>
        </div>

        {/* Featured toggle */}
        <div>
          <span className="mb-1.5 block text-[10px] font-semibold tracking-[0.24em] text-white/40 uppercase">
            Featured
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={values.featured}
            onClick={() => patch({ featured: !values.featured })}
            className={`focus-visible:ring-accent/60 inline-flex items-center gap-2.5 rounded-xl border px-3 py-2 text-[12px] font-medium outline-none transition-colors duration-200 focus-visible:ring-2 ${
              values.featured
                ? 'border-accent/50 bg-accent/20 text-white'
                : 'border-accent/20 bg-black/40 text-white/55 hover:border-accent/50'
            }`}
          >
            <span
              className={`relative h-4 w-7 rounded-full transition-colors duration-200 ${
                values.featured ? 'bg-accent' : 'bg-white/20'
              }`}
            >
              <span
                className={`absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all duration-200 ${
                  values.featured ? 'left-3.5' : 'left-0.5'
                }`}
              />
            </span>
            Show as featured
          </button>
        </div>

        {/* Thumbnail upload */}
        <div>
          <span className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold tracking-[0.24em] text-white/40 uppercase">
              Thumbnail
            </span>
            <span className="text-[10px] text-white/25">Optional</span>
          </span>
          <div className="flex items-center gap-3">
            <span className="bg-surface relative grid h-16 w-24 shrink-0 place-items-center overflow-hidden rounded-lg border border-accent/15">
              {values.thumbnail ? (
                <img src={values.thumbnail} alt="" className="h-full w-full object-cover" />
              ) : (
                <ImagePlus className="h-5 w-5 text-white/20" strokeWidth={1.7} />
              )}
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => thumbnailInput.current?.click()}
                className={ghostButtonClass}
              >
                <Upload className="h-3.5 w-3.5" strokeWidth={2} />
                {values.thumbnail ? 'Replace' : 'Upload image'}
              </button>
              {values.thumbnail ? (
                <button
                  type="button"
                  onClick={() => patch({ thumbnail: '' })}
                  className={ghostButtonClass}
                >
                  Remove
                </button>
              ) : null}
            </div>
          </div>
          <input
            ref={thumbnailInput}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => {
              void handleThumbnail(event.target.files)
              event.target.value = ''
            }}
          />
        </div>

        {/* Screenshots upload */}
        <div>
          <span className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold tracking-[0.24em] text-white/40 uppercase">
              Screenshots
            </span>
            <span className="text-[10px] text-white/25">{values.screenshots.length} added</span>
          </span>

          {values.screenshots.length > 0 ? (
            <div className="mb-2.5 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {values.screenshots.map((shot, index) => (
                <span
                  key={`${shot.slice(0, 24)}-${index}`}
                  className="group bg-surface relative aspect-[16/10] overflow-hidden rounded-lg border border-accent/15"
                >
                  <img src={shot} alt="" className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeScreenshot(index)}
                    aria-label={`Remove screenshot ${index + 1}`}
                    className="bg-void/70 absolute top-1 right-1 grid h-6 w-6 place-items-center rounded-md border border-accent/25 text-white/80 transition hover:border-accent/60 hover:text-white"
                  >
                    <X className="h-3 w-3" strokeWidth={2.2} />
                  </button>
                </span>
              ))}
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => screenshotsInput.current?.click()}
            className={ghostButtonClass}
          >
            <ImagePlus className="h-3.5 w-3.5" strokeWidth={2} />
            Add screenshots
          </button>
          <input
            ref={screenshotsInput}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(event) => {
              void handleScreenshots(event.target.files)
              event.target.value = ''
            }}
          />
        </div>
      </form>
    </FloatingWindow>
  )
}
