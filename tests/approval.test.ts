import { expect, test } from 'bun:test'
import { mkdtempSync, rmSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

async function run(env: Record<string, string>, ...args: string[]) {
  const child = Bun.spawn([process.execPath, 'src/index.ts', ...args], {
    cwd: new URL('..', import.meta.url).pathname,
    stdout: 'pipe',
    stderr: 'pipe',
    env: { ...process.env, ...env },
  })
  const [stdout, stderr, code] = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
    child.exited,
  ])
  return { stdout, stderr, code }
}

test('rejected plan cannot generate, approved can', async () => {
  const stateDir = mkdtempSync(join(tmpdir(), 'r2nstate-'))
  const outDir = mkdtempSync(join(tmpdir(), 'r2nout-'))
  const env = { R2N_STATE_DIR: stateDir }

  const c = await run(env, 'plan', 'create', 'blank', '-d', '-o', join(outDir, 'proj'))
  expect(c.code).toBe(0)
  const m = c.stdout.match(/Created plan (\S+)/)
  expect(m).not.toBeNull()
  const id = m![1]

  const g1 = await run(env, 'generate', id)
  expect(g1.code).not.toBe(0)

  const a = await run(env, 'approve', id)
  expect(a.code).toBe(0)

  const g2 = await run(env, 'generate', id)
  expect(g2.code).toBe(0)
  expect(existsSync(join(outDir, 'proj', 'README.md'))).toBe(true)

  const c2 = await run(env, 'plan', 'create', 'blank', '-d', '-o', join(outDir, 'proj2'))
  const id2 = c2.stdout.match(/Created plan (\S+)/)![1]
  await run(env, 'reject', id2, 'no')
  const g3 = await run(env, 'generate', id2)
  expect(g3.code).not.toBe(0)

  rmSync(stateDir, { recursive: true, force: true })
  rmSync(outDir, { recursive: true, force: true })
})
