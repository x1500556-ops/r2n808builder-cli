import { loadState, saveState } from '../core/state'
import { templatesRoot } from '../registry'
import { existsSync, readFileSync, mkdirSync, writeFileSync, readdirSync, statSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { renderDirectory, renderString } from '../util/template'
import { renderByoTemplate } from '../util/renderByo'

export function generatePlan(id: string) {
  const state = loadState()
  const p = state.plans[id]
  if (!p) { console.error('Plan not found:', id); process.exitCode = 1; return }
  if (p.status !== 'approved') {
    console.error(`Plan ${id} is not approved (status: ${p.status}). Approve it first.`)
    process.exitCode = 1
    return
  }

  const root = templatesRoot()
  const tmplDir = join(root, p.template)
  const isByo = !existsSync(tmplDir) && !!state.byoTemplates[p.template]

  if (isByo) {
    renderByoTemplate(state.byoTemplates[p.template], p.vars, p.outputDir)
  } else {
    if (!existsSync(tmplDir)) { console.error('Template missing:', p.template); process.exitCode = 1; return }
    const entries = readdirSync(tmplDir)
    const placeholderDir = entries.find((e) => e.includes('cookiecutter.project_slug') || e.includes('{{'))
    let srcDir = tmplDir
    if (placeholderDir) srcDir = join(tmplDir, placeholderDir)
    mkdirSync(p.outputDir, { recursive: true })
    if (srcDir !== tmplDir) {
      renderDirectory(srcDir, p.outputDir, p.vars)
    } else {
      for (const entry of entries) {
        if (entry === 'cookiecutter.json') continue
        const full = join(tmplDir, entry)
        const st = statSync(full)
        if (st.isDirectory()) {
          renderDirectory(full, join(p.outputDir, renderString(entry, p.vars)), p.vars)
        } else {
          const content = readFileSync(full, 'utf-8')
          const outName = renderString(entry, p.vars)
          mkdirSync(dirname(join(p.outputDir, outName)), { recursive: true })
          writeFileSync(join(p.outputDir, outName), renderString(content, p.vars), 'utf-8')
        }
      }
    }
  }

  if (Object.keys(state.keys).length) {
    const lines = Object.entries(state.keys).map(([k, v]) => `${k}=${v}`)
    writeFileSync(join(p.outputDir, '.env.example'), lines.join('\n') + '\n', 'utf-8')
  }

  p.status = 'generated' as any
  p.decisions.push({ at: new Date().toISOString(), action: 'generated' })
  saveState(state)
  console.log(`Generated project in ${p.outputDir}`)
}
