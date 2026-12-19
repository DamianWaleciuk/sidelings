/**
 * Refuses a creature that draws while its files load: the host gives the whole catalog 1000 ms for that. It counts the calls
 * all drawings are made of, as time depends on the computer. Not a test of the mod, as the host lets none of them count.
 */
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

import { CREATURES_DIR, creatureIds } from './registry'

/** Most creatures need 7 to 400. One that works out its poses while it loads needs 10,000 and more. */
const MOST_CALLS = 1_500
const COUNTED = [
  [Array.prototype, ['map', 'flatMap', 'fill', 'join', 'reverse']],
  [String.prototype, ['slice', 'repeat', 'padEnd', 'padStart', 'replace', 'replaceAll', 'split']],
] as const

let calls = 0
for (const [prototype, names] of COUNTED) {
  const methods = prototype as unknown as Record<string, (...args: unknown[]) => unknown>
  for (const name of names) {
    const method = methods[name]!
    methods[name] = function (this: unknown, ...args) {
      calls += 1
      return method.apply(this, args)
    }
  }
}
/** Loads a file of the catalog and tells how many calls that took. */
async function callsOf(file: string): Promise<number> {
  const before = calls
  await import(pathToFileURL(join(CREATURES_DIR, file)).href)
  return calls - before
}

// What all of them share comes first, or the first creature would answer for it.
await callsOf('../model/recipe.ts')
const slow: string[] = []
for (const id of creatureIds()) {
  const count = await callsOf(`${id}/index.ts`)
  if (process.argv.includes('--all')) console.log(`${id}: ${count}`)
  if (count > MOST_CALLS) slow.push(`${id}: ${count} calls while it loads, and ${MOST_CALLS} are the most`)
}
if (slow.length > 0) {
  console.error(`${slow.join('\n')}\nLet what functions make wait: "Computed drawings" in src/creatures/CLAUDE.md.`)
  process.exitCode = 1
}
