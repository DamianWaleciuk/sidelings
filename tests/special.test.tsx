import { expect, mock } from 'claude-code/testing'

import { CREATURES } from '../src/creatures/catalog'
import rabbit from '../src/creatures/catalog/rabbit'
import wolfit from '../src/creatures/catalog/wolfit'
import { paint } from '../src/creatures/model/paint'
import { SCENES, both, halved, lay, layProps, light, mirrored, solid } from '../src/creatures/model/scene'
import { LANGUAGE_CODES } from '../src/language'
import { IDLE_SCENE_MS } from '../src/pet/mood'
import { createWalk } from '../src/ui/panel/walk'
import type { Animation, Grid } from '../src/creatures/model/creature'
import type { Act, Mood, SpokenBubble } from '../types'
import { test } from './kit'

const CELL = {
  plugin: 'sidelings',
  component: 'BesidePrompt',
  surface: 'terminal',
  props: { maxColumns: 40, floatRows: 8, floatColumns: 40, isWorking: false, view: {} },
} as const

const same = (one: Animation, grid: Grid) => one.some(step => step.grid === grid)
const lengthOf = (animation: Animation) => animation.reduce((sum, { ms }) => sum + ms, 0)
const frame = (mood: Mood) => paint(rabbit.animations[mood][0].grid, rabbit.palette).flatMap(runs => runs.map(run => run.text)).join('')

type Drawing = { find: (query: { type: 'Box'; in: string }) => Promise<{ text: string } | undefined> }
const shown = async (ui: Drawing) => (await ui.find({ type: 'Box', in: 'pet' }))?.text.replaceAll('\n', '')

test('a prop is laid over what is there, cut at the edges, and a blank in it wipes out', () => {
  expect(lay(['AAAA', 'AAAA'], ['B.B', ' B'], 2, 0)).toEqual(['AABA', 'AA.B'])
  expect(lay(['AAAA', 'AAAA'], ['BB', 'BC'], -1, -1)).toEqual(['CAAA', 'AAAA'])
  expect(mirrored(['AB', 'C'])).toEqual(['ABBA', 'C..C'])
  expect(layProps(['....'], { one: ['AB'] }, [['one', 0, 0], ['one', 2, 0, 'flip']])).toEqual(['ABBA'])
  expect(() => layProps(['....'], {}, [['none', 0, 0]])).toThrow()
})

test('a whole drawing is cut into halves, each from its outer edge, and a solid prop lets nothing through', () => {
  expect(halved(['ABCD', '..E.'])).toEqual({ left: { 0: 'AB', 1: '..' }, right: { 0: 'DC', 1: '.E' } })
  expect(both({ 2: 'AB' })).toEqual({ left: { 2: 'AB' }, right: { 2: 'AB' } })
  expect(lay(['AAAAAA', 'AAAAAA'], solid(['.B..B.', '..B...']), 0, 0)).toEqual(['AB..BA', 'AABAAA'])
})

test('a light colours what is drawn and nothing else', () => {
  expect(light(['A.A', 'AAA'], ['ZZ.'])).toEqual(['Z.A', 'AAA'])
})

test('Wolfit is electrified from the ears down before it turns golden, with no light between its legs', () => {
  const { special } = wolfit.animations
  const first = (key: string, from = 0, to = wolfit.height) => special.findIndex(({ grid }) => grid.slice(from, to).some(row => row.includes(key)))
  const [ears, shoes, gold] = [first('Z', 0, 12), first('Z', 28), first('Y')]
  expect(ears).toBeGreaterThan(0)
  expect(shoes).toBeGreaterThan(ears)
  expect(gold).toBeGreaterThan(shoes)
  const middle = wolfit.width / 2
  for (const { grid } of special) expect(grid.slice(-5).map(row => row.slice(middle - 2, middle + 2)).join('')).not.toMatch(/[ZGYA]/)
})

for (const [id, { animations, idles, acts }] of Object.entries(CREATURES)) {
  test(`${id} has a special scene that is an event`, () => {
    const { special, work } = animations
    expect([lengthOf(special) >= 3_000, lengthOf(special) <= 5_000]).toEqual([true, true])
    expect(new Set(special.map(({ grid }) => grid.join('\n'))).size).toBeGreaterThan(6)
    // At its height most of the frame is another than when it just sits.
    const sitting = acts.breathe[0].grid.join('')
    const changed = special.map(({ grid }) => [...grid.join('')].filter((key, at) => key !== sitting[at]).length / sitting.length)
    expect(Math.max(...changed)).toBeGreaterThan(0.25)
    // A scene is played by the clock and is in no loop.
    for (const round of [...idles, work]) expect(same(round, special[0].grid)).toBe(false)
  })
}

// Recipes are not readable from a creature: one has a second scene where it is not the very same object as its special.
for (const [id, { animations, lines, acts, idles }] of Object.entries(CREATURES)) {
  const { encore, special, work } = animations
  if (encore === special) continue
  test(`${id} has a second scene that is an event of its own`, () => {
    expect([encore.length >= 28, encore.length <= 45]).toEqual([true, true])
    expect([lengthOf(encore) >= 4_400, lengthOf(encore) <= 5_000]).toEqual([true, true])
    expect(new Set(encore.map(({ grid }) => grid.join('\n'))).size).toBeGreaterThanOrEqual(22)
    expect(encore.slice(0, -1).filter(({ ms }) => ms < 80 || ms > 400)).toEqual([])
    // At its height over a quarter of the frame is another than when it just sits.
    const sitting = acts.breathe[0].grid.join('')
    const changed = encore.map(({ grid }) => [...grid.join('')].filter((key, at) => key !== sitting[at]).length / sitting.length)
    expect(Math.max(...changed)).toBeGreaterThan(0.25)
    // It is an event: in no loop.
    for (const round of [...idles, work]) expect(same(round, encore[0].grid)).toBe(false)
    for (const code of LANGUAGE_CODES) expect([code, lines[code].special?.length, lines[code].encore?.length]).toEqual([code, 2, 2])
  })
}

test('the stroll in VS Code has no scene in it', () => {
  const frames = new Set(createWalk(rabbit, 144).map(({ grid }) => grid))
  expect(rabbit.animations.special.filter(({ grid }) => frames.has(grid))).toEqual([])
})

test('the command plays the scene once, to its end', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on)
  const ui = await $.ui.mount(CELL)
  await $.command.run({ command: 'sidelings', args: 'special', origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } })
  expect(await shown(ui)).toBe(frame('special'))
  await clock.advance(lengthOf(rabbit.animations.special))
  expect(await shown(ui)).toBe(frame('idle'))
  await ui.unmount()
})

test('a long turn ends with the scene, a short one with joy', async ($, on) => {
  mock.clock(on)
  mock.store(on)
  on('turn.complete', (_, e) => ({ text: e.answer }))
  const ui = await $.ui.mount(CELL)
  for (const [durationMs, mood] of [[59_000, 'happy'], [60_000, 'special']] as const) {
    await $.turn.complete({ answer: 'Here it is.', durationMs, isAborted: false, turnId: 'turn', reason: 'answer' })
    expect(await shown(ui)).toBe(frame(mood))
  }
  await ui.unmount()
})

type Test = Parameters<Extract<Parameters<typeof test>[1], (...args: never[]) => unknown>>

const PLAYED = lengthOf(rabbit.animations.special)
const MINUTE = 60_000
const OWN = 'My nap has more tests.'
const { special: OF_SPECIAL = [], encore: OF_ENCORE = [] } = rabbit.lines.en
const isScene = ({ mood }: { mood: Mood }) => (SCENES as readonly Mood[]).includes(mood)

/** A rabbit that is out, unless `saved` says otherwise, with all it does and says, and when. */
function start([$, on]: Test, saved: Record<string, unknown> = {}) {
  const clock = mock.clock(on, { now: 1_000_000 })
  const entries = new Map<string, unknown>(Object.entries({ pets: { rabbit: 1, dragon: 2 }, ...saved }))
  on('store.get', (_, e) => ({ value: entries.get(e.key), version: entries.has(e.key) ? 1 : 0 }))
  on('store.set', (_, e) => {
    entries.set(e.key, e.value)
    return { value: { isSet: true, version: 1 } }
  })
  const moods: Array<{ mood: Mood; at: number }> = []
  const opened: Array<{ text: string; at: number }> = []
  let bubble: SpokenBubble | null = null
  let began = clock.now()
  on('state.set', async (_, e, next) => {
    const written = await next(e)
    if (written.value?.isSet === false) return written
    const at = clock.now() - began
    if (e.key === 'act') moods.push({ mood: (e.value as Act).mood, at })
    if (e.key === 'bubble') {
      const now = e.value as SpokenBubble | null
      if (now !== null && now.id !== bubble?.id) opened.push({ text: now.text, at })
      bubble = now
    }
    return written
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.register', () => ({ value: { command: 'sidelings' } }))
  on('agent.list', () => ({ value: [] }))
  on('ui.toast', () => ({ value: undefined }))
  on('prompt.submit', (_, e) => ({ text: e.text }))
  on('tool.call', () => ({ result: 'boom', isError: true }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  on('model.complete', () => ({ value: { isAnswered: true, text: OWN, usage: { input_tokens: 1, output_tokens: 1, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 } } }) as const)
  return {
    clock,
    entries,
    moods,
    opened,
    scenes: () => moods.filter(isScene),
    /** What was said about a scene. */
    told: () => opened.map(({ text }) => text).filter(text => [...OF_SPECIAL, ...OF_ENCORE].includes(text)),
    said: () => bubble?.text,
    /** The session begins, and all times are told from there. */
    begin: async () => {
      await $.session.start({ cwd: '/work', surface: 'terminal', isInteractive: true })
      began = clock.now()
    },
    run: (args: string) => $.command.run({ command: 'sidelings', args, origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } }),
    submit: () => $.prompt.submit({ text: 'fix the login', wait: false, origin: { kind: 'composer' } }),
    fail: () => $.tool.call({ tool: 'Bash', command: 'false' }),
    startTurn: () => $.turn.start({ text: 'build it', turnId: 'turn' }),
    stopTurn: () => $.turn.complete({ answer: '', durationMs: 1_000, isAborted: true, turnId: 'turn', reason: 'aborted' }),
  }
}

test('the command plays the two scenes in turn', async (...args) => {
  const { clock, run, scenes } = start(args)
  const turns = ['special', 'encore', 'special'] as const
  for (const scene of turns) {
    expect((await run('special'))?.text).toBe('Playing: special')
    await clock.advance(lengthOf(rabbit.animations[scene]))
  }
  expect(scenes().map(({ mood }) => mood)).toEqual([...turns])
  expect((await run('encore'))?.text).not.toBe('Playing: encore')
})

test('a scene ends with a line about it, also said by a hungry pet', async (...args) => {
  const { clock, run, said, moods } = start(args)
  for (const [scene, lines] of [['special', OF_SPECIAL], ['encore', OF_ENCORE]] as const) {
    await run('special')
    await clock.advance(lengthOf(rabbit.animations[scene]) - 1)
    expect(said()).toBeUndefined()
    await clock.advance(1)
    expect([moods.at(-1)?.mood, lines.includes(said() ?? '')]).toEqual(['idle', true])
    await clock.advance(8_000)
  }
})

for (const [what, act] of [
  ['a click', 'pet'],
  ['bed', 'sleep'],
  ['hiding it', 'pets hide'],
  ['another creature', 'pets dragon'],
  ['the same creature again', 'pets rabbit'],
  ['the grave', 'grave'],
] as const) {
  test(`a scene that is cut short by ${what} has no line`, async (...args) => {
    const { clock, run, told } = start(args)
    await run('special')
    await clock.advance(1_000)
    await run(act)
    await clock.advance(PLAYED)
    expect(told()).toEqual([])
  })
}

test('a creature chosen in another session tells nothing of a scene it did not play', async (...args) => {
  const { clock, run, entries, opened } = start(args, { settings: { pet: 'dragon' } })
  await run('special')
  await clock.advance(1_000)
  // The rabbit has lines about its own.
  entries.set('settings', { pet: 'rabbit' })
  await clock.advance(lengthOf(CREATURES['dragon']!.animations.special))
  expect(opened).toEqual([])
})

test('a bubble that is open is not replaced, and the line is not used up', async (...args) => {
  const { clock, run, submit, said, entries } = start(args, { bowl: { tokens: 1_000_000, days: {} } })
  await submit()
  await clock.advance(1)
  expect(said()).toBe(OWN)
  await run('special')
  await clock.advance(PLAYED)
  expect(said()).toBe(OWN)
  expect(JSON.stringify(entries.get('said/rabbit') ?? {})).not.toContain('special')
})

test('an idle pet plays one scene and is bored on time', async (...args) => {
  const { clock, begin, moods, scenes, told } = start(args)
  await begin()
  await clock.advance(3 * MINUTE - 1)
  expect(scenes()).toEqual([{ mood: 'special', at: IDLE_SCENE_MS }])
  expect(moods.filter(({ mood }) => mood === 'bored')).toEqual([{ mood: 'bored', at: MINUTE }])
  expect(told().length).toBe(1)
})

test('in a turn a scene comes every two minutes', async (...args) => {
  const { clock, begin, startTurn, moods, scenes } = start(args)
  await begin()
  await startTurn()
  await clock.advance(10 * MINUTE)
  expect(scenes().map(({ mood }) => mood)).toEqual(['special', 'encore', 'special', 'encore', 'special'])
  expect(scenes().map(({ at }) => at)).toEqual([2, 4, 6, 8, 10].map(count => count * MINUTE))
  expect(moods.map(({ mood }) => mood)).not.toContain('bored')
})

test('something that happens in a turn puts a scene off only for a moment', async (...args) => {
  const { clock, begin, startTurn, fail, moods, scenes } = start(args)
  await begin()
  await startTurn()
  await clock.advance(110_000)
  await fail()
  await clock.advance(20_000)
  const rested = moods.find(({ mood, at }) => mood === 'idle' && at > 110_000)?.at ?? 0
  expect(rested).toBeGreaterThan(110_000)
  expect(rested).toBeLessThan(2 * MINUTE)
  expect(scenes().map(({ at }) => at)).toEqual([rested + 10_000])
})

test('after a turn that came and went during a scene, boredom counts from its end', async (...args) => {
  const { clock, begin, startTurn, stopTurn, moods, scenes } = start(args)
  await begin()
  await clock.advance(IDLE_SCENE_MS + 1_000)
  await startTurn()
  await clock.advance(1_000)
  await stopTurn()
  await clock.advance(MINUTE)
  expect(scenes().length).toBe(1)
  expect(moods.filter(({ mood }) => mood === 'bored').map(({ at }) => at)).toEqual([IDLE_SCENE_MS + 2_000 + MINUTE])
})

for (const [who, saved] of [
  ['with only an egg', { pets: {}, growth: { level: 2, exp: 0 } }],
  ['with the pet hidden', { settings: { isHidden: true } }],
  ['with the pet in bed', { settings: { isAsleep: true } }],
] as const) {
  test(`${who} no scene is played, in a turn or out of it`, async (...args) => {
    const { clock, begin, startTurn, scenes, opened } = start(args, saved)
    await begin()
    await clock.advance(5 * MINUTE)
    await startTurn()
    await clock.advance(5 * MINUTE)
    expect([scenes(), opened]).toEqual([[], []])
  })
}
