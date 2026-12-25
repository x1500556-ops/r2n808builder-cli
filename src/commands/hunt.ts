import { huntTemplates, BUILTIN_META } from '../core/hunter'

export function runHunt(goal: string) {
  const results = huntTemplates(goal)
  console.log(`Hunter results for: "${goal}"`)
  console.log('')
  for (const r of results) {
    console.log(`${r.name}  (score ${r.score})`)
    console.log(`  matches: ${r.matches.join(', ') || 'none'}`)
    console.log(`  gaps: ${r.gaps.join(', ') || 'none'}`)
    console.log(`  risks: ${r.risks.join('; ') || 'none'}`)
    console.log(`  reason: ${r.reason}`)
    console.log('')
  }
}
