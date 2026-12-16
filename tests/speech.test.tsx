import { expect, mock, test } from 'claude-code/testing'

import { pickLine } from '../src/speech/pick'
import rabbit from '../src/creatures/catalog/rabbit'
import { PERSONALITIES } from '../src/personalities'
import { LANGUAGES, OCCASIONS } from '../src/personalities/personality'
import type { Language, Occasion } from '../src/personalities/personality'
import { bottomEdge, layoutBubble, wrap } from '../src/speech/bubble-layout'

const CELL = {
  plugin: 'sidelings',
  component: 'BesidePrompt',
  props: { maxColumns: 40, floatRows: 20, floatColumns: 80, isWorking: false, view: {} },
} as const

const lines = (language: Language, occasion: Occasion) => PERSONALITIES.lazy[language][occasion]
const isOneOf = (said: string | undefined, pool: readonly string[]) =>
  pool.includes((said ?? '').replace(/[│╭╮╰╯─×\s]+/g, ' ').trim())

const PET_CLICK = { type: 'down', x: 4, y: 4, button: 'left', in: 'pet' } as const
const BUBBLE_CLICK = { type: 'down', x: 3, y: 1, button: 'left', in: 'bubble' } as const

for (const [name, personality] of Object.entries(PERSONALITIES)) {
  test(`${name} has as many lines in every language, short enough for a bubble`, () => {
    for (const occasion of OCCASIONS) {
      const counts = LANGUAGES.map(language => personality[language][occasion].length)
      expect(Math.min(...counts)).toBeGreaterThan(1)
      expect(new Set(counts).size).toBe(1)
      const tooLong = LANGUAGES.flatMap(language => personality[language][occasion].filter(line => line.length > 60))
      expect(tooLong).toEqual([])
    }
  })
}

test('a line is not said twice in a row', () => {
  expect(pickLine(['a', 'b'], 'a', 0)).toBe('b')
  expect(pickLine(['a', 'b'], 'b', 0.99)).toBe('a')
  expect(pickLine(['a'], 'a', 0.5)).toBe('a')
})

test('a bubble fits its line, and gives up where the room is too small', () => {
  expect(layoutBubble('Zzz...', { columns: 80, rows: 13 })).toEqual({ width: 16, lines: ['Zzz...'] })
  expect(layoutBubble('one two three four five six seven eight', { columns: 80, rows: 13 })?.lines).toHaveLength(2)
  expect(layoutBubble('Zzz...', { columns: 15, rows: 13 })).toBeUndefined()
  expect(layoutBubble('Zzz...', { columns: 80, rows: 4 })).toBeUndefined()
  expect(wrap('a verylongword b', 5)).toEqual(['a', 'veryl', 'ongwo', 'rd b'])
})

test('the arrow is one line with the border', () => {
  expect(bottomEdge(16, 5)).toEqual(['╰────────╮  ╭──╯', '         ╰╮╭╯', '          ╰╯'])
})

test('petting the rabbit opens a bubble and a click on it closes it', async ($, on) => {
  mock.clock(on)
  mock.store(on)
  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...CELL, surface })
    await ui.pointer(PET_CLICK)
    const said = (await ui.find({ type: 'Box', in: 'bubble' }))?.text
    expect(isOneOf(said, lines('en', 'pet'))).toBe(true)

    expect((await ui.find({ type: 'Text', text: /╰╮╭╯/, in: 'bubble' }))?.props).toMatchObject({ color: rabbit.palette.O })

    await ui.pointer(BUBBLE_CLICK)
    expect(await ui.find({ key: 'bubble' })).toBeUndefined()
    expect(await ui.find({ key: 'pet' })).toBeDefined()
    await ui.unmount()
  }
})

test('a low window gets the rabbit without its bubble', async ($, on) => {
  mock.clock(on)
  mock.store(on)
  const ui = await $.ui.mount({ ...CELL, surface: 'terminal', props: { ...CELL.props, floatRows: 8 } })
  await ui.pointer(PET_CLICK)
  expect(await ui.find({ key: 'pet' })).toBeDefined()
  expect(await ui.find({ key: 'bubble' })).toBeUndefined()
  await ui.unmount()
})

test('a bubble closes by itself', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on)
  const ui = await $.ui.mount({ ...CELL, surface: 'terminal' })
  await ui.pointer(PET_CLICK)
  await clock.advance(7_900)
  expect(await ui.find({ key: 'bubble' })).toBeDefined()
  await clock.advance(200)
  expect(await ui.find({ key: 'bubble' })).toBeUndefined()
  await ui.unmount()
})

test('unasked, the rabbit speaks once and then keeps quiet for a while', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on)
  on('tool.call', () => ({ result: 'boom', isError: true }))
  const ui = await $.ui.mount({ ...CELL, surface: 'terminal' })

  await $.tool.call({ tool: 'Bash', command: 'false' })
  await ui.pointer(BUBBLE_CLICK)
  await $.tool.call({ tool: 'Bash', command: 'false' })
  expect(await ui.find({ key: 'bubble' })).toBeUndefined()

  await clock.advance(60_000)
  await $.tool.call({ tool: 'Bash', command: 'false' })
  expect(await ui.find({ key: 'bubble' })).toBeDefined()
  await ui.unmount()
})

test('the rabbit speaks Polish when saved so, and nothing when muted', async ($, on) => {
  mock.clock(on)
  mock.store(on, { settings: { language: 'pl' } })
  const ui = await $.ui.mount({ ...CELL, surface: 'terminal' })
  await ui.pointer(PET_CLICK)
  expect(isOneOf((await ui.find({ type: 'Box', in: 'bubble' }))?.text, lines('pl', 'pet'))).toBe(true)

  await $.command.run({ command: 'sidelings', args: 'mute', origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } })
  expect(await ui.find({ key: 'bubble' })).toBeUndefined()
  await ui.pointer(PET_CLICK)
  expect(await ui.find({ key: 'bubble' })).toBeUndefined()
  await ui.unmount()
})
