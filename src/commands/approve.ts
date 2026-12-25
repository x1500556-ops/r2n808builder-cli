import { loadState, saveState } from '../core/state'

export function approvePlan(id: string, note?: string) {
  const state = loadState()
  const p = state.plans[id]
  if (!p) { console.error('Plan not found:', id); process.exitCode = 1; return }
  if (p.status === 'rejected') { console.error('Cannot approve a rejected plan.'); process.exitCode = 1; return }
  p.status = 'approved'
  p.decisions.push({ at: new Date().toISOString(), action: 'approved', note })
  saveState(state)
  console.log(`Plan ${id} approved.`)
}

export function rejectPlan(id: string, note?: string) {
  const state = loadState()
  const p = state.plans[id]
  if (!p) { console.error('Plan not found:', id); process.exitCode = 1; return }
  p.status = 'rejected'
  p.decisions.push({ at: new Date().toISOString(), action: 'rejected', note })
  saveState(state)
  console.log(`Plan ${id} rejected.`)
}

export function requestChanges(id: string, note: string) {
  const state = loadState()
  const p = state.plans[id]
  if (!p) { console.error('Plan not found:', id); process.exitCode = 1; return }
  p.status = 'changes_requested'
  p.decisions.push({ at: new Date().toISOString(), action: 'request_changes', note })
  saveState(state)
  console.log(`Plan ${id}: changes requested.`)
}
