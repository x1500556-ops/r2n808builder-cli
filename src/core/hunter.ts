export interface TemplateMeta {
  name: string
  description: string
  keywords: string[]
  risks: string[]
}

export const BUILTIN_META: TemplateMeta[] = [
  {
    name: 'angularjs',
    description: 'AngularJS 1.x web app with gulp-free http-server setup',
    keywords: ['angular', 'angularjs', 'frontend', 'spa', 'web', 'javascript', 'mvc'],
    risks: ['AngularJS 1.x is legacy; consider Angular for new projects', 'No automated tests included'],
  },
  {
    name: 'blank',
    description: 'Minimal blank project scaffold',
    keywords: ['blank', 'minimal', 'starter', 'empty'],
    risks: ['No framework included; you must add your own'],
  },
  {
    name: 'angular',
    description: 'Modern Angular application scaffold (cookiecutter style)',
    keywords: ['angular', 'typescript', 'spa', 'web', 'frontend', 'modern'],
    risks: ['Requires Node.js and Angular CLI', 'Heavier bundle size'],
  },
]

export interface HuntResult {
  name: string
  score: number
  matches: string[]
  gaps: string[]
  risks: string[]
  reason: string
}

export function huntTemplates(goal: string, metas: TemplateMeta[] = BUILTIN_META): HuntResult[] {
  const goalWords = goal.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean)
  const results: HuntResult[] = metas.map((m) => {
    const haystack = (m.name + ' ' + m.description + ' ' + m.keywords.join(' ')).toLowerCase()
    const matches = goalWords.filter((w) => haystack.includes(w))
    const gaps = goalWords.filter((w) => !haystack.includes(w))
    const score = matches.length
    const reason = matches.length
      ? `Matches: ${matches.join(', ')}`
      : 'No keyword matches; low relevance'
    return { name: m.name, score, matches, gaps, risks: m.risks, reason }
  })
  return results.sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
}
