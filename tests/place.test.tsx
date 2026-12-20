import { expect, mock } from 'claude-code/testing'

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
