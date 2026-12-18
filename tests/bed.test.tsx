import { expect, mock } from 'claude-code/testing'

import rabbit from '../src/creatures/catalog/rabbit'
import { paint } from '../src/creatures/model/paint'
import type { Grid, Palette } from '../src/creatures/model/creature'
import { LAMPS, LAMP_PALETTE } from '../src/pet/lamp'
import { test } from './kit'

const CELL = {
  plugin: 'sidelings',
  component: 'BesidePrompt',
  surface: 'terminal',
  props: { maxColumns: 40, floatRows: 8, floatColumns: 40, isWorking: true, view: {} },
} as const
const CLICK = { type: 'down', x: 4, y: 4, button: 'left', in: 'pet' } as const

const command = (args: string) =>
  ({ command: 'sidelings', args, origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } }) as const
const textOf = (grid: Grid, palette: Palette) => paint(grid, palette).flatMap(runs => runs.map(run => run.text)).join('')
const BED = textOf(rabbit.animations.bed[0].grid, rabbit.palette)

test('the lamp goes on and out, the pet stays in bed through the work, and a click wakes it', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on, { bowl: { tokens: 1_000_000, days: {} } })
  let calls = 0
  on('model.complete', () => {
    calls += 1
    return { deny: 'not in this test' }
  })
  on('tool.call', () => ({ result: 'boom', isError: true }))
  const ui = await $.ui.mount(CELL)
  const pet = async () => (await ui.find({ type: 'Box', in: 'pet' }))?.text.replaceAll('\n', '')
  const hasLamp = async (grid: Grid) => {
    const rows = paint(grid, LAMP_PALETTE).map(runs => runs.map(run => run.text).join(''))
    return (await ui.find({ type: 'Text', text: rows[1] ?? '' })) !== undefined
  }

  await $.command.run(command('sleep'))
  expect([await hasLamp(LAMPS.bedtime!), await hasLamp(LAMPS.lightsOut!)]).toEqual([true, false])
  await clock.advance(1_800)
  expect([await hasLamp(LAMPS.bedtime!), await hasLamp(LAMPS.lightsOut!)]).toEqual([false, true])
  expect(await pet()).toBe(BED)
  await clock.advance(1_800)
  expect([await hasLamp(LAMPS.bedtime!), await hasLamp(LAMPS.lightsOut!)]).toEqual([false, false])

  await $.tool.call({ tool: 'Bash', command: 'false' })
  expect(await pet()).toBe(BED)
  expect(await ui.find({ key: 'bubble' })).toBeUndefined()
  expect(calls).toBe(0)

  await ui.pointer(CLICK)
  expect(await pet()).not.toBe(BED)
  expect(await ui.find({ key: 'bubble' })).toBeDefined()
  await ui.unmount()
})
