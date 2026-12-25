import { analyzeDirectory } from '../core/rea'

export function runRea(target: string) {
  const report = analyzeDirectory(target)
  console.log(`Target: ${report.target}`)
  console.log(`Files: ${report.fileCount}`)
  console.log(`Dirs: ${report.dirs.length}`)
  console.log(`Frameworks: ${report.frameworks.join(', ') || 'none'}`)
  console.log(`Entry points: ${report.entryPoints.join(', ') || 'none'}`)
  console.log('Extensions:')
  for (const [ext, n] of Object.entries(report.extensions)) console.log(`  ${ext}: ${n}`)
  console.log(`Summary: ${report.summary}`)
}
