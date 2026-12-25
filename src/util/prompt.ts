import * as readline from 'node:readline'

export async function ask(question: string, defaultValue?: string): Promise<string> {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout })
  const prompt = defaultValue !== undefined
    ? `${question} [${defaultValue}]: `
    : `${question}: `
  return new Promise((resolve) => {
    rl.question(prompt, (answer) => {
      rl.close()
      const trimmed = answer.trim()
      resolve(trimmed === '' && defaultValue !== undefined ? defaultValue : trimmed)
    })
  })
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
