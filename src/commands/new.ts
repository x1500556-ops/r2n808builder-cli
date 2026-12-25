import { existsSync, readFileSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { templatesRoot } from '../registry'
import { renderDirectory, renderString } from '../util/template'
import { ask, slugify } from '../util/prompt'

export async function runNew(templateName: string, outputDir?: string, useDefaults = false) {
  const root = templatesRoot()
  const tmplDir = join(root, templateName)
  if (!existsSync(tmplDir)) {
    console.error(`Unknown template: ${templateName}`)
    console.error('Run "r2n808builder list" to see available templates.')
    process.exitCode = 1
    return
  }

  const ccPath = join(tmplDir, 'cookiecutter.json')
  let vars: Record<string, string> = {}
  if (existsSync(ccPath)) {
    const raw = JSON.parse(readFileSync(ccPath, 'utf-8'))
    for (const [key, defaultVal] of Object.entries(raw)) {
      if (useDefaults) {
        vars[key] = String(defaultVal)
      } else {
        const answer = await ask(key, String(defaultVal))
        vars[key] = answer
      }
    }
  } else {
    if (useDefaults) {
      vars.project_name = 'My Project'
      vars.project_slug = slugify(vars.project_name)
      vars.project_description = 'A new project'
      vars.author_name = 'Your Name'
    } else {
      const name = await ask('project_name', 'My Project')
      vars.project_name = name
      vars.project_slug = slugify(name)
      vars.project_description = await ask('project_description', 'A new project')
      vars.author_name = await ask('author_name', 'Your Name')
    }
  }

  if (!vars.project_slug) vars.project_slug = slugify(vars.project_name || 'project')

  let srcDir = tmplDir
  const entries = readdirSync(tmplDir)
  const placeholderDir = entries.find((e) => e.includes('cookiecutter.project_slug') || e.includes('{{'))
  if (placeholderDir) srcDir = join(tmplDir, placeholderDir)

  const finalOutput = outputDir || vars.project_slug
  if (existsSync(finalOutput)) {
    console.error(`Output directory already exists: ${finalOutput}`)
    process.exitCode = 1
    return
  }
  mkdirSync(finalOutput, { recursive: true })

  if (srcDir !== tmplDir) {
    renderDirectory(srcDir, finalOutput, vars)
  } else {
    for (const entry of readdirSync(tmplDir)) {
      if (entry === 'cookiecutter.json') continue
      const p = join(tmplDir, entry)
      const st = statSync(p)
      if (st.isDirectory()) {
        renderDirectory(p, join(finalOutput, renderString(entry, vars)), vars)
      } else {
        const content = readFileSync(p, 'utf-8')
        const outName = renderString(entry, vars)
        mkdirSync(dirname(join(finalOutput, outName)), { recursive: true })
        writeFileSync(join(finalOutput, outName), renderString(content, vars), 'utf-8')
      }
    }
  }

  console.log(`Created project in ${finalOutput}`)
}
