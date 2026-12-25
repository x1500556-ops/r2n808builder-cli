import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { homedir } from 'node:os'

export interface PlanDecision { at: string; action: string; note?: string }

export interface Plan {
  id: string
  template: string
  vars: Record<string, string>
  outputDir: string
  status: 'pending' | 'approved' | 'rejected' | 'changes_requested'
  checklist: string[]
  decisions: PlanDecision[]
  createdAt: string
}

export interface ByoTemplate {
  name: string
  description: string
  version: string
  variables: Record<string, string>
  files: { path: string; content: string }[]
  angularSnippets: { name: string; code: string }[]
}

export interface State {
  plans: Record<string, Plan>
  byoTemplates: Record<string, ByoTemplate>
  keys: Record<string, string>
}

function stateDir(): string {
  return process.env.R2N_STATE_DIR || join(homedir(), '.r2n808builder')
}

export function statePath(): string {
  return join(stateDir(), 'state.json')
}

export function loadState(): State {
  const p = statePath()
  if (!existsSync(p)) return { plans: {}, byoTemplates: {}, keys: {} }
  try {
    return JSON.parse(readFileSync(p, 'utf-8')) as State
  } catch {
    return { plans: {}, byoTemplates: {}, keys: {} }
  }
}

export function saveState(s: State) {
  const d = stateDir()
  mkdirSync(d, { recursive: true })
  writeFileSync(statePath(), JSON.stringify(s, null, 2), 'utf-8')
}

export function newId(): string {
  return 'plan-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6)
}
