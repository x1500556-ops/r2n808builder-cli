import type { ByoTemplate } from './state'

export interface ManifestValidation {
  ok: boolean
  errors: string[]
  template?: ByoTemplate
}

function isSafePath(p: string): boolean {
  if (typeof p !== 'string' || p.trim() === '') return false
  if (p.startsWith('/') || p.startsWith('\\')) return false
  const parts = p.split(/[\\/]/)
  if (parts.includes('..') || parts.includes('.')) return false
  return true
}

export function validateManifest(raw: any): ManifestValidation {
  const errors: string[] = []
  if (!raw || typeof raw !== 'object') {
    return { ok: false, errors: ['Manifest must be a JSON object'] }
  }
  if (typeof raw.name !== 'string' || raw.name.trim() === '') errors.push('name is required (string)')
  if (typeof raw.description !== 'string') errors.push('description is required (string)')
  if (typeof raw.version !== 'string') errors.push('version is required (string)')
  if (!raw.variables || typeof raw.variables !== 'object' || Array.isArray(raw.variables)) {
    errors.push('variables must be an object')
  }
  if (!Array.isArray(raw.files)) {
    errors.push('files must be an array')
  } else {
    raw.files.forEach((f: any, i: number) => {
      if (!f || typeof f !== 'object') { errors.push(`files[${i}] must be an object`); return }
      if (typeof f.path !== 'string' || !isSafePath(f.path)) errors.push(`files[${i}].path invalid or unsafe`)
      if (typeof f.content !== 'string') errors.push(`files[${i}].content must be a string`)
    })
  }
  if (!Array.isArray(raw.angularSnippets)) {
    if (raw.angularSnippets !== undefined) errors.push('angularSnippets must be an array if provided')
  } else {
    raw.angularSnippets.forEach((s: any, i: number) => {
      if (!s || typeof s !== 'object') { errors.push(`angularSnippets[${i}] must be an object`); return }
      if (typeof s.name !== 'string') errors.push(`angularSnippets[${i}].name must be a string`)
      if (typeof s.code !== 'string') errors.push(`angularSnippets[${i}].code must be a string`)
    })
  }
  if (errors.length) return { ok: false, errors }

  const template: ByoTemplate = {
    name: raw.name.trim(),
    description: raw.description,
    version: raw.version,
    variables: raw.variables || {},
    files: (raw.files || []).map((f: any) => ({ path: f.path, content: f.content })),
    angularSnippets: (raw.angularSnippets || []).map((s: any) => ({ name: s.name, code: s.code })),
  }
  return { ok: true, errors: [], template }
}

export function escapeForPreview(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\{\{/g, '&#123;&#123;')
    .replace(/\}\}/g, '&#125;&#125;')
}
