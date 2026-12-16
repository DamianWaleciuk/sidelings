import { expect, mock, test } from 'claude-code/testing'

import { paint } from '../src/creatures/model/paint'
import rabbit from '../src/creatures/catalog/rabbit'
import type { Grid } from '../src/creatures/model/creature'
import type { Mood } from '../types'

const CELL = {
  plugin: 'sidelings',
  component: 'BesidePrompt',
  props: { maxColumns: 40, floatRows: 20, floatColumns: 80, isWorking: false, view: {} },
} as const

const SURFACES = ['terminal', 'desktop'] as const

/** The text a grid comes to, as the whole pet reads on screen. */
const textOf = (grid: Grid) => paint(grid, rabbit.palette).flatMap(runs => runs.map(run => run.text)).join('')
const frame = (mood: Mood, step: number) => textOf(rabbit.animations[mood][step]!.grid)

type Drawing = { find: (query: { type: 'Box'; in: string }) => Promise<{ text: string } | undefined> }
const shown = async (ui: Drawing) => (await ui.find({ type: 'Box', in: 'pet' }))?.text.replaceAll('\n', '')

test('the rabbit idles, frame after frame, on both surfaces', async ($, on) => {
  mock.clock(on)
  mock.store(on)
  for (const surface of SURFACES) {
    const ui = await $.ui.mount({ ...CELL, surface })
    expect(await shown(ui)).toBe(frame('idle', 0))
    await ui.advance(rabbit.animations.idle[0].ms + 80)
    expect(await shown(ui)).toBe(frame('idle', 1))
    await ui.unmount()
  }
})

test('a failed tool makes the rabbit sad, then it settles', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on)
  on('tool.call', () => ({ result: 'boom', isError: true }))

  const ui = await $.ui.mount({ ...CELL, surface: 'terminal' })
  await $.tool.call({ tool: 'Bash', command: 'false' })
  expect(await shown(ui)).toBe(frame('sad', 0))

  await clock.advance(4_000)
  expect(await shown(ui)).toBe(frame('idle', 0))

  await clock.advance(3 * 60_000)
  expect(await shown(ui)).toBe(frame('sleep', 0))
  await ui.unmount()
})

test('the rabbit works while Claude does', async ($, on) => {
  mock.clock(on)
  mock.store(on)
  const ui = await $.ui.mount({ ...CELL, surface: 'terminal', props: { ...CELL.props, isWorking: true } })
  expect(await shown(ui)).toBe(frame('work', 0))
  await ui.unmount()
})

test('the rabbit leaves a narrow window alone', async ($, on) => {
  mock.clock(on)
  mock.store(on)
  const ui = await $.ui.mount({ ...CELL, surface: 'terminal', props: { ...CELL.props, maxColumns: 6 } })
  expect(await ui.find({ type: 'Client' })).toBeUndefined()
  await ui.unmount()
})
