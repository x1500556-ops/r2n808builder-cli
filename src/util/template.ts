import { mkdirSync, readdirSync, statSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join, relative, dirname } from 'node:path'

export function renderString(input: string, vars: Record<string, string>): string {
  return input.replace(/\{\{\s*(?:cookiecutter\.)?(\w+)\s*\}\}/g, (_, key) => {
    return Object.prototype.hasOwnProperty.call(vars, key) ? vars[key] : `{{ ${key} }}`
  })
}

export function renderDirectory(srcDir: string, outDir: string, vars: Record<string, string>) {
  if (!existsSync(srcDir)) throw new Error(`Template directory not found: ${srcDir}`)
  mkdirSync(outDir, { recursive: true })
  for (const entry of readdirSync(srcDir)) {
    const srcPath = join(srcDir, entry)
    const renderedName = renderString(entry, vars)
    const outPath = join(outDir, renderedName)
    const stat = statSync(srcPath)
    if (stat.isDirectory()) {
      renderDirectory(srcPath, outPath, vars)
    } else {
      const raw = readFileSync(srcPath)
      let text: string
      try {
        text = raw.toString('utf-8')
        if (text.includes('\uFFFD')) throw new Error('binary')
        const rendered = renderString(text, vars)
        mkdirSync(dirname(outPath), { recursive: true })
        writeFileSync(outPath, rendered, 'utf-8')
      } catch {
        mkdirSync(dirname(outPath), { recursive: true })
        writeFileSync(outPath, raw)
      }
    }
  }
}
