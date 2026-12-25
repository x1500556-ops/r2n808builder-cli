import { loadState, saveState } from '../core/state'
import { validateManifest } from '../core/manifest'
import { readFileSync, existsSync } from 'node:fs'

export function byoImport(filePath: string) {
  if (!existsSync(filePath)) { console.error('File not found:', filePath); process.exitCode = 1; return }
  let raw: any
  try { raw = JSON.parse(readFileSync(filePath, 'utf-8')) } catch (e) {
    console.error('Invalid JSON:', (e as Error).message); process.exitCode = 1; return
  }
  const res = validateManifest(raw)
  if (!res.ok) {
    console.error('Manifest invalid:')
    for (const e of res.errors) console.error('  - ' + e)
    process.exitCode = 1
    return
  }
  const state = loadState()
  state.byoTemplates[res.template!.name] = res.template!
  saveState(state)
  console.log(`Imported BYO template: ${res.template!.name} (${res.template!.files.length} files)`)
}

export function byoValidate(filePath: string) {
  if (!existsSync(filePath)) { console.error('File not found:', filePath); process.exitCode = 1; return }
  let raw: any
  try { raw = JSON.parse(readFileSync(filePath, 'utf-8')) } catch (e) {
    console.error('Invalid JSON:', (e as Error).message); process.exitCode = 1; return
  }
  const res = validateManifest(raw)
  if (!res.ok) {
    console.error('Manifest invalid:')
    for (const e of res.errors) console.error('  - ' + e)
    process.exitCode = 1
    return
  }
  console.log('Manifest valid:', res.template!.name)
}

export function byoList() {
  const state = loadState()
  const names = Object.keys(state.byoTemplates)
  if (!names.length) { console.log('No BYO templates.'); return }
  for (const n of names) {
    const t = state.byoTemplates[n]
    console.log(`${n}  v${t.version}  ${t.files.length} files  - ${t.description}`)
  }
}

export function byoPreview(name: string) {
  const state = loadState()
  const t = state.byoTemplates[name]
  if (!t) { console.error('BYO template not found:', name); process.exitCode = 1; return }
  console.log(`Template: ${t.name} (v${t.version})`)
  console.log(`Description: ${t.description}`)
  console.log('Variables:')
  for (const [k, v] of Object.entries(t.variables)) console.log(`  ${k} = ${v}`)
  console.log('File tree:')
  for (const f of t.files) console.log(`  ${f.path}`)
  if (t.angularSnippets.length) {
    console.log('Angular snippets:')
    for (const s of t.angularSnippets) {
      console.log(`  -- ${s.name} --`)
      console.log(s.code)
    }
  }
}
