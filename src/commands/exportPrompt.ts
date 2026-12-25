import { loadState } from '../core/state'

export function exportPromptPack(goal?: string, planId?: string) {
  const state = loadState()
  const plan = planId ? state.plans[planId] : undefined
  const template = plan?.template || 'angularjs'
  const vars = plan?.vars || {}

  const freebuff = [
    '# Freebuff Prompt Pack',
    '',
    `Goal: ${goal || 'Build a project'}`,
    `Template: ${template}`,
    `Variables: ${JSON.stringify(vars)}`,
    '',
    'Instructions for Freebuff:',
    '- Reverse-engineer the goal into components and data flow.',
    '- Scaffold using the selected cookiecutter template.',
    '- Keep BYO keys as labelled placeholders (no real secrets).',
    '- Run tests and report results.',
    '- Do not push without explicit approval.',
  ].join('\n')

  const aiStudio = [
    '# AI Studio Twin Mirror Prompt',
    '',
    `Goal: ${goal || 'Build a project'}`,
    `Template: ${template}`,
    '',
    'Mirror of the Freebuff prompt for AI Studio. Do not edit AI Studio directly.',
    'Use this prompt to generate a parallel prototype for comparison.',
    'Variables: ' + JSON.stringify(vars),
  ].join('\n')

  console.log('===== FREEBUFF PROMPT PACK =====')
  console.log(freebuff)
  console.log('')
  console.log('===== AI STUDIO TWIN MIRROR PROMPT =====')
  console.log(aiStudio)
}
