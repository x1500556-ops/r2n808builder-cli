import { expect, test } from 'bun:test'
import { huntTemplates } from '../src/core/hunter'

test('hunter ranks angular template high for angular goal', () => {
  const results = huntTemplates('angular web app')
  expect(['angular', 'angularjs']).toContain(results[0].name)
  expect(results[0].score).toBeGreaterThan(0)
})

test('hunter returns gaps for unmatched words', () => {
  const results = huntTemplates('react native mobile')
  const top = results.find((r) => r.name === 'blank')!
  expect(top.gaps).toContain('react')
})

test('hunter risks present', () => {
  const results = huntTemplates('angular')
  for (const r of results) expect(Array.isArray(r.risks)).toBe(true)
})
