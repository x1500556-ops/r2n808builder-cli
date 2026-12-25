import { loadState, saveState } from '../core/state'

export function keysAdd(label: string, placeholder: string) {
  const state = loadState()
  state.keys[label] = placeholder
  saveState(state)
  console.log(`Stored placeholder key: ${label}`)
}

export function keysList() {
  const state = loadState()
  const entries = Object.entries(state.keys)
  if (!entries.length) { console.log('No keys stored.'); return }
  for (const [k, v] of entries) console.log(`${k} = ${v}`)
}

export function keysRemove(label: string) {
  const state = loadState()
  if (!state.keys[label]) { console.error('Key not found:', label); process.exitCode = 1; return }
  delete state.keys[label]
  saveState(state)
  console.log(`Removed key: ${label}`)
}
