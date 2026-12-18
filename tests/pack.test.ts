import { expect, mock } from 'claude-code/testing'

import { CREATURES } from '../src/creatures/catalog'
import dragon from '../src/creatures/catalog/dragon'
import { OCCASIONS, TOPICS } from '../src/creatures/model/personality'
import { LANGUAGE_CODES } from '../src/language'
import { jokesAbout, linesFor } from '../src/pet/line'
import { addToRound, drawFrom, keyOf } from '../src/pet/pack'
import { test } from './kit'

/** Chance that is the same at every run. */
function createRandom(seed: number): () => number {
  let state = seed
  return () => {
    state = (state * 48_271) % 2_147_483_647
    return state / 2_147_483_647
  }
}

const countOf = (lines: readonly string[], said: readonly string[]) => lines.map(line => said.filter(one => one === line).length)
const repeatsIn = (said: readonly string[]) => said.filter((line, at) => line === said[at - 1])

test('every line comes once before any comes again, and never twice in a row', () => {
  for (const size of [2, 3, 4, 8]) {
    const lines = Array.from({ length: size }, (_, at) => `line ${at}`)
    const random = createRandom(size)
    const said: string[] = []
    let round: readonly string[] = []
    for (let count = 0; count < 100 * size; count += 1) {
      const line = drawFrom(lines, round, [], random())!
      round = addToRound(lines, round, line)
      said.push(line)
    }
    expect([size, countOf(lines, said), repeatsIn(said)]).toEqual([size, lines.map(() => 100), []])
    for (let at = 0; at < said.length; at += size) expect(new Set(said.slice(at, at + size)).size).toBe(size)
    // In no fixed order, where there is a choice.
    if (size > 3) expect(new Set(Array.from({ length: 100 }, (_, at) => said.slice(at * size, (at + 1) * size).join())).size).toBeGreaterThan(10)
  }
})

test('a line said last elsewhere is not drawn, even where it is all that is left', () => {
  const lines = ['a', 'b', 'c']
  for (const roll of [0, 0.5, 0.99]) {
    expect(drawFrom(lines, ['a', 'b'].map(keyOf), [], roll)).toBe('c')
    expect(drawFrom(lines, ['a', 'b'].map(keyOf), [keyOf('c')], roll)).toBe('a')
    expect(drawFrom(lines, ['a', 'b', 'c'].map(keyOf), [keyOf('a')], roll)).toBe('b')
    // Where not all can be kept away from, the first is: it is what the person saw last.
    expect(drawFrom(['a', 'b'], [], [keyOf('a'), keyOf('b')], roll)).toBe('b')
    expect(drawFrom(['a'], ['a'].map(keyOf), [keyOf('a')], roll)).toBe('a')
    expect(drawFrom([], [], [], roll)).toBeUndefined()
  }
})

test('a catalog that changed goes on with the lines there are', () => {
  const lines = ['a', 'b', 'new']
  const round = ['gone', 'a', 'b'].map(keyOf)
  expect(drawFrom(lines, round, [], 0)).toBe('new')
  expect(addToRound(lines, round, 'new')).toEqual(['a', 'b', 'new'].map(keyOf))
  expect(addToRound(lines, ['a', 'b', 'new'].map(keyOf), 'a')).toEqual([keyOf('a')])
})

test('no two lines that a creature draws from have the same key', () => {
  const clashes: unknown[] = []
  for (const pet of Object.values(CREATURES)) {
    for (const language of LANGUAGE_CODES) {
      const packs = [...[...OCCASIONS, 'risen' as const].map(one => linesFor(pet, language, one)), ...TOPICS.map(one => jokesAbout(pet, language, one))]
      for (const lines of packs) if (new Set(lines.map(keyOf)).size !== lines.length) clashes.push([pet.id, language, lines])
    }
  }
  expect(clashes).toEqual([])
})

type Test = Parameters<Extract<Parameters<typeof test>[1], (...args: never[]) => unknown>>
type Entry = { value: unknown; version: number }
const GREETINGS = linesFor(dragon, 'en', 'hello')

/** A dragon that is out, which greets again and again; `entries` is the store, which outlives the session, and `isFailing` tells of which calls for its lines it fails. */
function start([$, on]: Test, entries: Map<string, Entry>, isFailing: (call: 'get' | 'set') => boolean = () => false) {
  const clock = mock.clock(on, { now: 1_000_000 })
  on('store.get', (_, e) => {
    if (e.key.startsWith('said') && isFailing('get')) throw new Error('no store')
    return entries.get(e.key) ?? { value: undefined, version: 0 }
  })
  on('store.set', (_, e) => {
    if (e.key.startsWith('said') && isFailing('set')) throw new Error('no store')
    const version = entries.get(e.key)?.version ?? 0
    if (e.ifVersion !== undefined && e.ifVersion !== version) return { value: { isSet: false, version } }
    entries.set(e.key, { value: e.value, version: version + 1 })
    return { value: { isSet: true, version: version + 1 } }
  })
  let text: string | undefined
  on('state.set', async (_, e, next) => {
    const written = await next(e)
    if (e.key === 'bubble') text = (e.value as { text: string } | null)?.text
    return written
  })
  return async () => {
    await $.command.run({ command: 'sidelings', args: 'pets dragon', origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } })
    const said = text
    await clock.advance(10_000)
    return said ?? 'nothing'
  }
}
const newStore = () =>
  new Map<string, Entry>(Object.entries({ settings: { pet: 'dragon' }, pets: { dragon: 1, beaver: 2 }, bowl: { tokens: 1_000_000, days: {} } }).map(([key, value]) => [key, { value, version: 1 }]))

/** The store of the tests below, each of which is a session of its own. */
const shared = newStore()
const heard: string[] = []
const SESSIONS = 3

for (let session = 1; session <= SESSIONS; session += 1) {
  test(`session ${session} draws on where the one before stopped`, async (...args) => {
    const greet = start(args, shared)
    // Not whole rounds, so that a session ends within one.
    for (let count = 0; count < 4 * GREETINGS.length + 1; count += 1) heard.push(await greet())
    const whole = heard.slice(0, heard.length - (heard.length % GREETINGS.length))
    expect([countOf(GREETINGS, whole), repeatsIn(heard)]).toEqual([GREETINGS.map(() => whole.length / GREETINGS.length), []])
  })
}

for (const [name, isFailing] of [
  ['cannot be read', () => true],
  ['cannot be written', (call: 'get' | 'set') => call === 'set'],
] as const) {
  test(`a store of lines that ${name} keeps the pet neither silent nor saying the same`, async (...args) => {
    const greet = start(args, newStore(), isFailing)
    const said: string[] = []
    for (let count = 0; count < 3 * GREETINGS.length; count += 1) said.push(await greet())
    expect([countOf(GREETINGS, said), repeatsIn(said)]).toEqual([GREETINGS.map(() => 3), []])
  })
}

test('what another session says meanwhile is kept, and what is no list of lines is let go', async (...args) => {
  const entries = newStore()
  entries.set('said/dragon', { value: { last: 7, rounds: { 'en/hello': 'x', 'en/pet': [1, 'k'] } }, version: 3 })
  const greet = start(args, entries)
  expect(GREETINGS).toContain(await greet())
  const { value } = entries.get('said/dragon')!
  const { rounds } = value as { rounds: Record<string, string[]> }
  expect([rounds['en/hello']?.length, rounds['en/pet']]).toEqual([1, ['k']])
  // Elsewhere all the others but one are said.
  const left = GREETINGS.filter(line => keyOf(line) !== rounds['en/hello']![0]).at(-1)!
  entries.set('said/dragon', { value: { ...(value as object), rounds: { ...rounds, 'en/hello': GREETINGS.filter(line => line !== left).map(keyOf) } }, version: 9 })
  expect(await greet()).toBe(left)
})
