import { mkdirSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { renderString } from './template'
import type { ByoTemplate } from '../core/state'

export function renderByoTemplate(bt: ByoTemplate, vars: Record<string, string>, outputDir: string) {
  mkdirSync(outputDir, { recursive: true })
  for (const f of bt.files) {
    const outPath = join(outputDir, renderString(f.path, vars))
    mkdirSync(dirname(outPath), { recursive: true })
    writeFileSync(outPath, renderString(f.content, vars), 'utf-8')
  }
}
