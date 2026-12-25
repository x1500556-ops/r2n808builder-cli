import { readdirSync, statSync, readFileSync, existsSync } from 'node:fs'
import { join, extname, relative } from 'node:path'

export interface ReaReport {
  target: string
  fileCount: number
  dirs: string[]
  extensions: Record<string, number>
  frameworks: string[]
  entryPoints: string[]
  summary: string
}

export function analyzeDirectory(target: string): ReaReport {
  const extensions: Record<string, number> = {}
  const dirs: string[] = []
  const files: string[] = []
  let fileCount = 0

  function walk(dir: string) {
    if (!existsSync(dir)) return
    for (const entry of readdirSync(dir)) {
      if (entry === 'node_modules' || entry === '.git' || entry === 'dist') continue
      const p = join(dir, entry)
      const st = statSync(p)
      if (st.isDirectory()) {
        dirs.push(relative(target, p))
        walk(p)
      } else {
        fileCount++
        files.push(relative(target, p))
        const ext = extname(entry) || '(none)'
        extensions[ext] = (extensions[ext] || 0) + 1
      }
    }
  }
  walk(target)

  const frameworks: string[] = []
  const allFiles = files.join('\n').toLowerCase()
  if (allFiles.includes('angular')) frameworks.push('Angular/AngularJS')
  if (allFiles.includes('react')) frameworks.push('React')
  if (allFiles.includes('vue')) frameworks.push('Vue')
  if (existsSync(join(target, 'package.json'))) frameworks.push('Node/npm')
  if (existsSync(join(target, 'requirements.txt'))) frameworks.push('Python')
  if (existsSync(join(target, 'cookiecutter.json'))) frameworks.push('Cookiecutter template')

  const entryPoints: string[] = []
  for (const candidate of ['index.html', 'main.ts', 'app.js', 'index.js', 'src/index.ts', 'src/main.ts']) {
    if (existsSync(join(target, candidate))) entryPoints.push(candidate)
  }

  const summary = `${fileCount} files, ${dirs.length} dirs; frameworks: ${frameworks.join(', ') || 'none detected'}; entries: ${entryPoints.join(', ') || 'none'}`
  return { target, fileCount, dirs, extensions, frameworks, entryPoints, summary }
}
