import type { Project } from '../types/project'

/**
 * Pure helpers that translate between the editable form shape and the stored
 * `Project` shape. Kept free of React and browser APIs so it stays testable
 * and reusable.
 */

export type ProjectFormValues = {
  name: string
  category: string
  description: string
  technologies: string
  features: string
  githubUrl: string
  liveUrl: string
  featured: boolean
  thumbnail: string
  screenshots: string[]
}

export type ProjectFormErrors = Partial<Record<keyof ProjectFormValues, string>>

const DEFAULT_CATEGORY = 'Web App'

export function createProjectId(): string {
  const random = Math.random().toString(36).slice(2, 8)
  return `p_${Date.now().toString(36)}_${random}`
}

export function isValidUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export function parseTechnologies(value: string): string[] {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

export function parseFeatures(value: string): string[] {
  return value
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean)
}

export function emptyFormValues(): ProjectFormValues {
  return {
    name: '',
    category: DEFAULT_CATEGORY,
    description: '',
    technologies: '',
    features: '',
    githubUrl: '',
    liveUrl: '',
    featured: false,
    thumbnail: '',
    screenshots: [],
  }
}

export function projectToFormValues(project: Project): ProjectFormValues {
  return {
    name: project.name,
    category: project.category,
    description: project.description,
    technologies: project.technologies.join(', '),
    features: project.features.join('\n'),
    githubUrl: project.githubUrl,
    liveUrl: project.liveUrl,
    featured: project.featured,
    thumbnail: project.thumbnail,
    screenshots: [...project.screenshots],
  }
}

export function validateProjectForm(values: ProjectFormValues): ProjectFormErrors {
  const errors: ProjectFormErrors = {}

  if (!values.name.trim()) {
    errors.name = 'Give your project a name.'
  }
  if (!values.category.trim()) {
    errors.category = 'Pick a category.'
  }
  if (!values.description.trim()) {
    errors.description = 'Add a short description.'
  }
  if (parseTechnologies(values.technologies).length === 0) {
    errors.technologies = 'List at least one technology.'
  }
  if (values.githubUrl.trim() && !isValidUrl(values.githubUrl.trim())) {
    errors.githubUrl = 'Enter a valid URL starting with http:// or https://.'
  }
  if (values.liveUrl.trim() && !isValidUrl(values.liveUrl.trim())) {
    errors.liveUrl = 'Enter a valid URL starting with http:// or https://.'
  }

  return errors
}

export function formValuesToProject(
  values: ProjectFormValues,
  existing?: Project,
): Project {
  const now = Date.now()
  return {
    id: existing?.id ?? createProjectId(),
    name: values.name.trim(),
    category: values.category.trim(),
    description: values.description.trim(),
    technologies: parseTechnologies(values.technologies),
    thumbnail: values.thumbnail,
    screenshots: [...values.screenshots],
    features: parseFeatures(values.features),
    githubUrl: values.githubUrl.trim(),
    liveUrl: values.liveUrl.trim(),
    featured: values.featured,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  }
}
