import { expect, test } from 'bun:test'

async function run(...args: string[]) {
  const child = Bun.spawn([process.execPath, 'src/index.ts', ...args], {
    cwd: new URL('..', import.meta.url).pathname,
    stdout: 'pipe',
    stderr: 'pipe',
  })
  const [stdout, stderr, code] = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
    child.exited,
  ])
  return { stdout, stderr, code }
}

test('shows help', async () => {
  const result = await run('--help')
  expect(result.code).toBe(0)
  expect(result.stdout).toContain('Usage: r2n808builder-cli')
})

test('lists templates', async () => {
  const result = await run('list')
  expect(result.code).toBe(0)
  expect(result.stdout).toContain('angularjs')
  expect(result.stdout).toContain('blank')
})

test('version flag works', async () => {
  const result = await run('-v')
  expect(result.code).toBe(0)
  expect(result.stdout).toContain('r2n808builder-cli')
})
