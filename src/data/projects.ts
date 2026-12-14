import type { Project } from '../types/project'

/**
 * The single source of truth for FLOAT's project showcase.
 *
 * Add, reorder or remove entries here to change the seed collection — the
 * workspace generates a floating window for every entry automatically and the
 * data is persisted to IndexedDB on first run. No UI code needs to change.
 */

type ImageSize =
  | 'square_hd'
  | 'square'
  | 'portrait_4_3'
  | 'portrait_16_9'
  | 'landscape_4_3'
  | 'landscape_16_9'

const image = (prompt: string, size: ImageSize = 'landscape_4_3') =>
  `https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=${encodeURIComponent(
    prompt,
  )}&image_size=${size}`

export const SEED_PROJECTS: Project[] = [
  {
    id: 'sketch-float',
    name: 'Sketch.Float',
    category: 'Design',
    description:
      'A collaborative sketching canvas for turning rough product ideas into shareable wireframes in seconds.',
    technologies: ['React', 'TypeScript', 'Canvas API', 'Zustand'],
    thumbnail: image(
      'dark futuristic glassmorphism wireframing tool interface, lavender purple accents, deep navy background, floating glass panels, minimal product screenshot',
    ),
    screenshots: [
      image(
        'collaborative whiteboard wireframe editor, dark glassmorphism UI, purple accent lines, multi cursor presence, deep navy',
      ),
      image(
        'design export panel, dark glassmorphism interface, purple gradient buttons, minimal layout',
      ),
    ],
    features: [
      'Real-time collaborative canvas',
      'Pen, shape and text tools',
      'Export to PNG and SVG',
      'Keyboard-first command palette',
    ],
    githubUrl: 'https://github.com/float-lab/sketch-float',
    liveUrl: 'https://sketch.float.app',
    featured: true,
    createdAt: Date.parse('2026-01-06T09:20:00Z'),
    updatedAt: Date.parse('2026-02-18T14:05:00Z'),
  },
  {
    id: 'notes-md',
    name: 'Notes.md',
    category: 'Web App',
    description:
      'A distraction-free markdown notebook that keeps your thoughts organised and available offline.',
    technologies: ['React', 'Markdown', 'IndexedDB', 'Tailwind CSS'],
    thumbnail: image(
      'dark minimal markdown note taking app interface, glassmorphism panels, lavender purple accent, deep navy background, product screenshot',
    ),
    screenshots: [
      image(
        'split view markdown editor and live preview, dark UI, purple accent headings, minimal typography',
      ),
    ],
    features: [
      'Live markdown preview',
      'Offline-first local storage',
      'Full-text search',
      'Tag based organisation',
    ],
    githubUrl: 'https://github.com/float-lab/notes-md',
    liveUrl: 'https://notes.float.app',
    featured: true,
    createdAt: Date.parse('2026-01-12T11:00:00Z'),
    updatedAt: Date.parse('2026-02-21T16:40:00Z'),
  },
  {
    id: 'prototype-fig',
    name: 'Prototype.Fig',
    category: 'Design',
    description:
      'Turn static mockups into clickable prototypes with animated transitions and shareable review links.',
    technologies: ['Framer Motion', 'React', 'WebGL', 'TypeScript'],
    thumbnail: image(
      'dark futuristic prototyping tool UI, glassmorphism canvas, purple gradient nodes and connectors, deep navy background, product screenshot',
    ),
    screenshots: [
      image(
        'prototype transition timeline editor, dark glassmorphism interface, purple accent timeline, minimal controls',
      ),
      image(
        'device preview frames showing a mobile app prototype, dark UI, purple accents, floating glass panels',
      ),
    ],
    features: [
      'Drag-and-drop hotspots',
      'Transition timeline editor',
      'Device preview frames',
      'Shareable review links',
    ],
    githubUrl: 'https://github.com/float-lab/prototype-fig',
    liveUrl: 'https://prototype.float.app',
    featured: true,
    createdAt: Date.parse('2026-01-18T08:30:00Z'),
    updatedAt: Date.parse('2026-02-24T10:15:00Z'),
  },
  {
    id: 'render-png',
    name: 'Render.PNG',
    category: 'Experiment',
    description:
      'A real-time WebGL renderer that turns shader experiments into shareable frames.',
    technologies: ['WebGL', 'GLSL', 'Three.js', 'Vite'],
    thumbnail: image(
      'abstract generative shader artwork on a dark background, volumetric purple and violet gradients, futuristic, high detail',
    ),
    screenshots: [
      image(
        'shader code editor overlay on top of animated generative visuals, dark UI, purple accent syntax, minimal',
      ),
    ],
    features: [
      'Live shader editor',
      'GPU profiler overlay',
      'Preset gallery',
      'Frame export',
    ],
    githubUrl: 'https://github.com/float-lab/render-png',
    liveUrl: 'https://render.float.app',
    featured: false,
    createdAt: Date.parse('2026-01-24T13:45:00Z'),
    updatedAt: Date.parse('2026-02-11T09:05:00Z'),
  },
  {
    id: 'readme-studio',
    name: 'Readme Studio',
    category: 'Tool',
    description:
      'Compose polished README files with a live preview and a built-in badge builder.',
    technologies: ['React', 'TypeScript', 'Markdown', 'Vite'],
    thumbnail: image(
      'dark developer documentation editor interface, glassmorphism panels, purple accent buttons, markdown preview, deep navy',
    ),
    screenshots: [
      image(
        'badge builder panel inside a dark documentation tool, purple gradient badges, minimal glassmorphism UI',
      ),
    ],
    features: [
      'Live split preview',
      'Badge builder',
      'Template library',
      'One-click markdown export',
    ],
    githubUrl: 'https://github.com/float-lab/readme-studio',
    liveUrl: 'https://readme.float.app',
    featured: false,
    createdAt: Date.parse('2026-01-29T15:10:00Z'),
    updatedAt: Date.parse('2026-02-14T12:30:00Z'),
  },
  {
    id: 'index-ts',
    name: 'Index.ts',
    category: 'Experiment',
    description:
      'A tiny type-driven playground for exploring TypeScript generics visually.',
    technologies: ['TypeScript', 'React', 'Web Workers'],
    thumbnail: image(
      'dark code playground interface showing colourful typescript type definitions, purple syntax highlighting, glassmorphism panels, deep navy',
    ),
    screenshots: [
      image(
        'visual type inference graph, dark UI, purple nodes and edges, glassmorphism panel, minimal technical diagram',
      ),
    ],
    features: [
      'Type inference visualiser',
      'Shareable snippets',
      'Human readable error explanations',
      'Dark and light themes',
    ],
    githubUrl: 'https://github.com/float-lab/index-ts',
    liveUrl: 'https://index.float.app',
    featured: false,
    createdAt: Date.parse('2026-02-03T10:25:00Z'),
    updatedAt: Date.parse('2026-02-09T17:50:00Z'),
  },
]
