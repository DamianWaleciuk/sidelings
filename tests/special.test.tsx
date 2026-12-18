import { expect, mock } from 'claude-code/testing'

import { CREATURES } from '../src/creatures/catalog'
import rabbit from '../src/creatures/catalog/rabbit'
import wolfit from '../src/creatures/catalog/wolfit'
import { paint } from '../src/creatures/model/paint'
import { lay, layProps, light, mirrored } from '../src/creatures/model/scene'
import { createWalk } from '../src/ui/panel/walk'
import type { Animation } from '../src/creatures/model/creature'
import type { Mood } from '../types'
import { test } from './kit'

const CELL = {
  plugin: 'sidelings',
  component: 'BesidePrompt',
  surface: 'terminal',
  props: { maxColumns: 40, floatRows: 8, floatColumns: 40, isWorking: false, view: {} },
} as const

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
    // It comes once in a round of idling and of work.
    for (const round of [...idles, work]) expect(round.filter(step => step.grid === special[0].grid).length).toBe(1)
  })
}

test('in VS Code the scene comes once in a trip, where the pet has stopped', () => {
  const [first] = rabbit.animations.special
  const places = createWalk(rabbit, 144).filter(({ grid }) => grid === first.grid).map(({ x }) => x)
  expect(places.length).toBe(2)
  expect(new Set(places).size).toBe(1)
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
