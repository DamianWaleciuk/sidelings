import { expect, mock } from 'claude-code/testing'

import fireFox from '../src/creatures/catalog/fire-fox'
import { placeAround, sizeOf } from '../src/ui/terminal/standing-pet'
import { standingStyles } from '../src/ui/styles/terminal'
import { test } from './kit'

const BESIDE = { maxColumns: 40, floatRows: 8, floatColumns: 40, isWorking: false, view: {} } as const

test('the floor is level with the lower line of the prompt, whatever is under it', async ($, on) => {
  mock.clock(on)
  mock.store(on, { pets: { rabbit: 1 } })
  const ui = await $.ui.mount({ plugin: 'sidelings', component: 'BesidePrompt', surface: 'terminal', props: BESIDE })
  const heights = async () => [(await ui.find({ key: 'bowl' }))?.props.bottom, (await ui.find({ key: 'floor' }))?.props.bottom]
  await ui.resize({ columns: 1, rows: 24, in: 'level' })
  /** The prompt with so many rows under it, the lowest with text as far as the pet. */
  const look = (footer: number, lines = 1) =>
    ui.setBeneath([
      { x: 0, y: 0, columns: 1, rows: 4, kind: 'conversation' },
      { x: 0, y: 22 - footer - lines, columns: 1, rows: 1, kind: 'conversation' },
      { x: 0, y: 23 - footer, columns: 1, rows: 1, kind: 'conversation' },
      { x: 0, y: 23, columns: 1, rows: 1, kind: 'interface' },
    ], { in: 'level' })
  expect(await heights()).toEqual([0, 1])

  // A status line of the person, a row of another mod, a list of agents; and back.
  for (const footer of [2, 3, 7, 1]) {
    await look(footer)
    expect(await heights()).toEqual([footer - 1, footer])
  }
  // A prompt of more lines grows upwards.
  await look(3, 5)
  expect(await heights()).toEqual([2, 3])
  // With no line in sight it stays.
  await ui.setBeneath([], { in: 'level' })
  expect(await heights()).toEqual([2, 3])
  await ui.unmount()
})

type Test = Parameters<Extract<Parameters<typeof test>[1], (...args: never[]) => unknown>>
const desktop = (props: Partial<typeof BESIDE> | { maxColumns: number; floatRows: number; floatColumns: number }) =>
  ({ plugin: 'sidelings', component: 'BesidePrompt', surface: 'desktop', props: { ...BESIDE, ...props } }) as const
const say = async ($: Test[0]) => {
  for (const name of ['rabbit', 'dragon']) await $.command.run({ command: 'sidelings', args: `pets ${name}` } as never)
}

test('in the desktop app a bubble over the head is no wider than the room beside the message box', async ($, on) => {
  mock.clock(on)
  mock.store(on, { pets: { rabbit: 1, dragon: 1 } })
  const ui = await $.ui.mount(desktop({ maxColumns: 26, floatRows: 20, floatColumns: 120 }))
  await say($)
  const bubble = await ui.find({ type: 'Client', key: 'bubble' })
  expect(bubble).toBeDefined()
  expect(Number(bubble?.props.width)).toBeLessThanOrEqual(26)
  await ui.unmount()
})

test('in the desktop app a bubble wider than the pet reaches into the free room on its right, not over the message box', () => {
  const { columns } = sizeOf(fireFox)
  const beside = { rows: 20, place: standingStyles.bubbleBeside, isLevel: false }
  const placeIn = (overColumns: number | undefined, text: string) =>
    placeAround({ pet: fireFox, bubble: { id: 1, text }, room: { columns: 120, rows: 20, overColumns }, beside, hasNoBraille: true })
  for (const overColumns of [26, 32, 60]) {
    const placed = placeIn(overColumns, 'A, to ty. Liczyłem na Mędrca. Trudno, niech będzie.')
    const { width = 0, tip } = placed?.speech ?? {}
    const right = Number(placed?.place.right)
    // Its left edge is no further left than the pet, its right one within the room, and its arrow still over the middle of the pet.
    expect([width > columns, width + right <= columns, columns - right <= overColumns, Number(tip) + right]).toEqual([true, true, true, columns / 2])
  }
  expect(Number(placeIn(60, 'Hej.')?.place.right)).toBe(0)
  // Where nothing tells of room on the right, it stays level with the pet.
  expect(placeIn(undefined, 'A, to ty. Liczyłem na Mędrca. Trudno, niech będzie.')?.place.right).toBe(0)
})

test('in a window of the desktop app with no room beside the message box the pet is over it', async ($, on) => {
  mock.clock(on)
  mock.store(on, { pets: { rabbit: 1, dragon: 1 } })
  for (const maxColumns of [0, 5]) {
    const ui = await $.ui.mount(desktop({ maxColumns, floatRows: 20, floatColumns: 60 }))
    await say($)
    const place = (await ui.find({ key: 'over-box' }))?.props
    expect([place?.position, place?.anchor, place?.bottom, place?.right]).toEqual(['absolute', 'above', 0, 0])
    expect(await ui.find({ type: 'Client', key: 'pet' })).toBeDefined()
    expect(await ui.find({ type: 'Client', key: 'bubble' })).toBeDefined()
    await ui.unmount()
  }
  // With too few rows it would be cut.
  const low = await $.ui.mount(desktop({ maxColumns: 0, floatRows: 3, floatColumns: 60 }))
  expect(await low.find({ key: 'over-box' })).toBeUndefined()
  await low.unmount()
})

test('in the desktop app all of the pet has a ground that takes clicks, and the rows of its burst have none', async ($, on) => {
  mock.clock(on)
  mock.store(on, { pets: { 'fire-fox': 1 }, settings: { pet: 'fire-fox' } })
  const { rows } = sizeOf(fireFox)
  const heard = async (ui: { findAll: (what: { type: 'Box'; in: string }) => Promise<readonly { props: object }[]> }) =>
    (await ui.findAll({ type: 'Box', in: 'pet' })).map(({ props }) => props as Record<string, unknown>).filter(({ position }) => position === 'absolute')
  const ui = await $.ui.mount(desktop({ maxColumns: 60, floatRows: 20, floatColumns: 120 }))
  const ground = { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#00000001', height: rows }
  expect(await heard(ui)).toEqual([expect.objectContaining(ground)])
  await ui.pointer({ type: 'down', x: 4, y: 4, button: 'left', in: 'pet' })
  expect(Number((await ui.find({ type: 'Client', key: 'pet' }))?.props.height)).toBeGreaterThan(rows)
  expect(await heard(ui)).toEqual([expect.objectContaining(ground)])
  await ui.unmount()

  // The terminal gives clicks to all of it as it is.
  const terminal = await $.ui.mount({ plugin: 'sidelings', component: 'BesidePrompt', surface: 'terminal', props: BESIDE })
  expect(await heard(terminal)).toEqual([])
  await terminal.unmount()
})
