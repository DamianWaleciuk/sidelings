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
