import { expect, test } from 'bun:test'
import { validateManifest, escapeForPreview } from '../src/core/manifest'

const validManifest = {
  name: 'my-tmpl',
  description: 'desc',
  version: '1.0.0',
  variables: { project_name: 'X' },
  files: [{ path: 'index.html', content: '<h1>{{project_name}}</h1>' }],
  angularSnippets: [{ name: 'ctrl', code: 'angular.module("a",[])' }],
}

test('valid manifest passes', () => {
  const r = validateManifest(validManifest)
  expect(r.ok).toBe(true)
  expect(r.template!.name).toBe('my-tmpl')
})

test('missing name fails', () => {
  const m = { ...validManifest, name: '' }
  const r = validateManifest(m)
  expect(r.ok).toBe(false)
  expect(r.errors.join(' ')).toContain('name')
})

test('unsafe path fails', () => {
  const m = { ...validManifest, files: [{ path: '../evil.js', content: 'x' }] }
  const r = validateManifest(m)
  expect(r.ok).toBe(false)
})

test('escapeForPreview neutralizes braces and html', () => {
  const out = escapeForPreview('<script>{{x}}</script>')
  expect(out).not.toContain('<script>')
  expect(out).not.toContain('{{')
})
