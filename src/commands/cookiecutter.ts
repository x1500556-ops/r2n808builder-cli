import { spawnSync } from 'node:child_process'

export function runCookiecutter(template: string, extraArgs: string[] = []) {
  const res = spawnSync('cookiecutter', [template, ...extraArgs], { stdio: 'inherit' })
  if (res.error) {
    console.error('cookiecutter is not installed or not on PATH.')
    console.error('Install it with: pip install cookiecutter')
    console.error('Or: uv tool install cookiecutter')
    process.exitCode = 1
    return
  }
  if (res.status !== 0) {
    process.exitCode = res.status ?? 1
  }
}
