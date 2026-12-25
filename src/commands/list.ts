import { BUILTIN_TEMPLATES } from '../registry'
import { BUILTIN_META } from '../core/hunter'

export function runList() {
  console.log('Available built-in templates:')
  for (const t of BUILTIN_TEMPLATES) {
    const meta = BUILTIN_META.find((m) => m.name === t.name)
    console.log(`  ${t.name.padEnd(12)} ${t.description}`)
    if (meta) console.log(`               keywords: ${meta.keywords.join(', ')}`)
  }
  console.log('')
  console.log('Use: r2n808builder-cli plan create <template>')
}
