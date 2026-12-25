import { loadState, saveState, newId } from '../core/state'
import { templatesRoot } from '../registry'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { ask, slugify } from '../util/prompt'

export async function planCreate(templateName: string, outputDir?: string, useDefaults = false, varsOverride: Record<string, string> = {}) {
  const root = templatesRoot()
  const tmplDir = join(root, templateName)
  const state = loadState()
  const isByo = !existsSync(tmplDir) && !!state.byoTemplates[templateName]
  if (!existsSync(tmplDir) && !isByo) {
    console.error(`Unknown template: ${templateName}`)
    process.exitCode = 1
    return
  }

  let vars: Record<string, string> = { ...varsOverride }
  if (existsSync(join(root, templateName, 'cookiecutter.json'))) {
    const raw = JSON.parse(readFileSync(join(root, templateName, 'cookiecutter.json'), 'utf-8'))
    for (const [key, defaultVal] of Object.entries(raw)) {
      if (vars[key] !== undefined) continue
      if (useDefaults) vars[key] = String(defaultVal)
      else vars[key] = await ask(key, String(defaultVal))
    }
  } else if (isByo) {
    const bt = state.byoTemplates[templateName]
    for (const [key, defaultVal] of Object.entries(bt.variables)) {
      if (vars[key] !== undefined) continue
      if (useDefaults) vars[key] = String(defaultVal)
      else vars[key] = await ask(key, String(defaultVal))
    }
  } else {
    if (!vars.project_name) {
      const name = useDefaults ? 'My Project' : await ask('project_name', 'My Project')
      vars.project_name = name
    }
    if (!vars.project_slug) vars.project_slug = slugify(vars.project_name)
    if (!vars.project_description) vars.project_description = useDefaults ? 'A new project' : await ask('project_description', 'A new project')
    if (!vars.author_name) vars.author_name = useDefaults ? 'Your Name' : await ask('author_name', 'Your Name')
  }
  if (!vars.project_slug && vars.project_name) vars.project_slug = slugify(vars.project_name)

  const id = newId()
  const plan: any = {
    id,
    template: templateName,
    vars,
    outputDir: outputDir || vars.project_slug || templateName,
    status: 'pending',
    checklist: ['vars-filled', 'template-resolved'],
    decisions: [{ at: new Date().toISOString(), action: 'created' }],
    createdAt: new Date().toISOString(),
  }
  state.plans[id] = plan
  saveState(state)
  console.log(`Created plan ${id} (status: pending)`)
  console.log(`Template: ${templateName}`)
  console.log(`Output: ${plan.outputDir}`)
  console.log(`Next: r2n808builder approve ${id}`)
}

export function planList() {
  const state = loadState()
  const plans = Object.values(state.plans)
  if (!plans.length) { console.log('No plans.'); return }
  for (const p of plans) {
    console.log(`${p.id}  ${p.status.padEnd(18)}  ${p.template}  -> ${p.outputDir}`)
  }
}

export function planShow(id: string) {
  const state = loadState()
  const p = state.plans[id]
  if (!p) { console.error('Plan not found:', id); process.exitCode = 1; return }
  console.log(JSON.stringify(p, null, 2))
}
