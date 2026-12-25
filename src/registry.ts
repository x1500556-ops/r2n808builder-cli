import { existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

export function templatesRoot(): string {
  const here = dirname(fileURLToPath(import.meta.url))
  const candidates = [
    join(here, '..', 'templates'),
    join(here, 'templates'),
    join(process.cwd(), 'templates'),
  ]
  for (const c of candidates) {
    if (existsSync(c)) return c
  }
  return candidates[0]
}

export interface TemplateInfo {
  name: string
  description: string
}

export const BUILTIN_TEMPLATES: TemplateInfo[] = [
  { name: 'angularjs', description: 'AngularJS 1.x web app (cookiecutter style)' },
  { name: 'angular', description: 'Modern Angular app (cookiecutter style)' },
  { name: 'blank', description: 'Minimal blank project' },
]
