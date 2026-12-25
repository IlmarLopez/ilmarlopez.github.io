// Runs every suite against the same build, several at a time, and prints a summary.
// Each suite is its own process with its own browser and server, so they share nothing but dist/.
// VERIFY_JOBS sets how many run at once (default: one per two cores); VERIFY_JOBS=1 is one after another.
// Exit code: 0 all green, 1 a check failed, 2 a suite could not run (no dist/, no Chromium).
import { spawn } from 'node:child_process'
import os from 'node:os'
import { fileURLToPath } from 'node:url'

const SUITES = ['selftest', 'theme', 'palette', 'nav', 'commands', 'hero', 'journey', 'scene', 'wow', 'sections', 'contact', 'anchors', 'dialog', 'layout', 'nojs', 'reduced', 'a11y', 'seo', 'pages', 'js', 'redirects']

const jobs = Math.max(1, Math.floor(Number(process.env.VERIFY_JOBS)) || Math.ceil(os.availableParallelism() / 2))

/** A suite's output is held until it ends, so the lines of two suites do not mix. */
function run(name) {
  const file = fileURLToPath(new URL(`./${name}.mjs`, import.meta.url))
  const started = Date.now()
  return new Promise((done) => {
    const output = []
    const child = spawn(process.execPath, [file], { stdio: ['ignore', 'pipe', 'pipe'] })
    child.stdout.on('data', (chunk) => output.push(chunk))
    child.stderr.on('data', (chunk) => output.push(chunk))
    child.on('close', (status) => {
      process.stdout.write(Buffer.concat(output))
      done({ name, status: status ?? 2, seconds: Math.round((Date.now() - started) / 1000) })
    })
  })
}

const started = Date.now()
const queue = [...SUITES]
const outcomes = []
console.log(`${SUITES.length} suites, ${jobs} at a time`)
await Promise.all(
  Array.from({ length: jobs }, async () => {
    while (queue.length) outcomes.push(await run(queue.shift()))
  }),
)

console.log('\nSummary')
for (const name of SUITES) {
  const { status, seconds } = outcomes.find((outcome) => outcome.name === name)
  console.log(`  ${status === 0 ? 'OK     ' : status === 1 ? 'FAILED ' : 'NO RUN '} verify:${name} (${seconds} s)`)
}
console.log(`  ${Math.round((Date.now() - started) / 1000)} s in all`)
process.exitCode = Math.max(...outcomes.map((outcome) => outcome.status))
