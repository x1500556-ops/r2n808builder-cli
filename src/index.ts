#!/usr/bin/env bun
import { parseArgs } from 'node:util'
import { runList } from './commands/list'
import { planCreate, planList, planShow } from './commands/plan'
import { approvePlan, rejectPlan, requestChanges } from './commands/approve'
import { generatePlan } from './commands/generate'
import { byoImport, byoValidate, byoList, byoPreview } from './commands/byo'
import { keysAdd, keysList, keysRemove } from './commands/keys'
import { runRea } from './commands/rea'
import { runHunt } from './commands/hunt'
import { exportPromptPack } from './commands/exportPrompt'
import { runCookiecutter } from './commands/cookiecutter'

async function main() {
  const { values, positionals } = parseArgs({
    args: process.argv.slice(2),
    options: {
      help: { type: 'boolean', short: 'h' },
      version: { type: 'boolean', short: 'v' },
      output: { type: 'string', short: 'o' },
      defaults: { type: 'boolean', short: 'd' },
    },
    strict: false,
    allowPositionals: true,
  })

  if (values.help) { printHelp(); return }
  if (values.version) { console.log('r2n808builder-cli 1.0.0'); return }

  const cmd = positionals[0]
  if (!cmd || cmd === 'help') { printHelp(); return }

  if (cmd === 'list') { runList(); return }
  if (cmd === 'hunt') {
    const goal = positionals.slice(1).join(' ')
    if (!goal) { console.error('Usage: r2n808builder-cli hunt <goal>'); process.exitCode = 1; return }
    runHunt(goal); return
  }
  if (cmd === 'rea') {
    const target = positionals[1]
    if (!target) { console.error('Usage: r2n808builder-cli rea <target-dir>'); process.exitCode = 1; return }
    runRea(target); return
  }
  if (cmd === 'plan') {
    const sub = positionals[1]
    if (sub === 'create' || sub === 'new') {
      const template = positionals[2]
      if (!template) { console.error('Usage: plan create <template> [-o dir] [-d]'); process.exitCode = 1; return }
      await planCreate(template, values.output as string | undefined, Boolean(values.defaults), parseVars(positionals.slice(3)))
      return
    }
    if (sub === 'list') { planList(); return }
    if (sub === 'show') {
      const id = positionals[2]
      if (!id) { console.error('Usage: plan show <id>'); process.exitCode = 1; return }
      planShow(id); return
    }
    console.error('Unknown plan subcommand. Use create|list|show'); process.exitCode = 1; return
  }
  if (cmd === 'approve') {
    const id = positionals[1]
    if (!id) { console.error('Usage: approve <id> [note]'); process.exitCode = 1; return }
    approvePlan(id, positionals.slice(2).join(' ') || undefined); return
  }
  if (cmd === 'reject') {
    const id = positionals[1]
    if (!id) { console.error('Usage: reject <id> [note]'); process.exitCode = 1; return }
    rejectPlan(id, positionals.slice(2).join(' ') || undefined); return
  }
  if (cmd === 'request-changes') {
    const id = positionals[1]
    const note = positionals.slice(2).join(' ')
    if (!id || !note) { console.error('Usage: request-changes <id> <note>'); process.exitCode = 1; return }
    requestChanges(id, note); return
  }
  if (cmd === 'generate') {
    const id = positionals[1]
    if (!id) { console.error('Usage: generate <id>'); process.exitCode = 1; return }
    generatePlan(id); return
  }
  if (cmd === 'byo') {
    const sub = positionals[1]
    if (sub === 'import') { const f = positionals[2]; if (!f) { console.error('Usage: byo import <file>'); process.exitCode=1; return } byoImport(f); return }
    if (sub === 'validate') { const f = positionals[2]; if (!f) { console.error('Usage: byo validate <file>'); process.exitCode=1; return } byoValidate(f); return }
    if (sub === 'list') { byoList(); return }
    if (sub === 'preview') { const n = positionals[2]; if (!n) { console.error('Usage: byo preview <name>'); process.exitCode=1; return } byoPreview(n); return }
    console.error('Unknown byo subcommand. Use import|validate|list|preview'); process.exitCode = 1; return
  }
  if (cmd === 'keys') {
    const sub = positionals[1]
    if (sub === 'add') { const label = positionals[2]; const ph = positionals[3]; if (!label || !ph) { console.error('Usage: keys add <label> <placeholder>'); process.exitCode=1; return } keysAdd(label, ph); return }
    if (sub === 'list') { keysList(); return }
    if (sub === 'remove') { const label = positionals[2]; if (!label) { console.error('Usage: keys remove <label>'); process.exitCode=1; return } keysRemove(label); return }
    console.error('Unknown keys subcommand. Use add|list|remove'); process.exitCode = 1; return
  }
  if (cmd === 'export') {
    const sub = positionals[1]
    if (sub === 'prompt-pack' || sub === 'prompts') {
      const goal = positionals.slice(2).join(' ')
      exportPromptPack(goal || undefined, undefined)
      return
    }
    console.error('Unknown export subcommand. Use prompt-pack'); process.exitCode = 1; return
  }
  if (cmd === 'cookiecutter' || cmd === 'cc') {
    const template = positionals[1]
    if (!template) { console.error('Usage: cookiecutter <template>'); process.exitCode = 1; return }
    runCookiecutter(template, positionals.slice(2)); return
  }

  console.error(`Unknown command: ${cmd}`)
  console.error('Run "r2n808builder-cli --help" for usage.')
  process.exitCode = 1
}

function parseVars(args: string[]): Record<string, string> {
  const out: Record<string, string> = {}
  for (const a of args) {
    const idx = a.indexOf('=')
    if (idx > 0) out[a.slice(0, idx)] = a.slice(idx + 1)
  }
  return out
}

function printHelp() {
  console.log(`Usage: r2n808builder-cli [command] [options]

Commands:
  list                          List built-in templates
  hunt <goal>                   Hunter: score/rank templates for a goal
  rea <dir>                     Reverse-engineer a directory
  plan create <template>        Create a plan (pending approval)
  plan list                     List plans
  plan show <id>                Show plan details
  approve <id> [note]           Approve a plan
  reject <id> [note]            Reject a plan
  request-changes <id> <note>    Request changes
  generate <id>                 Generate files (only if approved)
  byo import <file>             Import/validate a BYO template manifest
  byo validate <file>           Validate a manifest
  byo list                      List BYO templates
  byo preview <name>            Preview file tree + snippets (text only)
  keys add <label> <placeholder> Add a BYO key/endpoint placeholder
  keys list                     List placeholders
  keys remove <label>           Remove a placeholder
  export prompt-pack [goal]     Export Freebuff + AI Studio prompts
  cookiecutter <template>       Run cookiecutter on a template

Options:
  -o, --output <dir>            Output directory
  -d, --defaults                Use defaults without prompting
  -h, --help                    Show help
  -v, --version                 Show version

Built-in templates:
  angularjs                     AngularJS 1.x web app
  angular                       Modern Angular app (cookiecutter style)
  blank                         Minimal blank project
`)
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err))
  process.exitCode = 1
})
