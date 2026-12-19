import { expect, mock } from 'claude-code/testing'

import { BURST_HEIGHT, RISE_AFTER_MS } from '../src/click-rules'
import { CREATURES } from '../src/creatures/catalog'
import dragon from '../src/creatures/catalog/dragon'
import wolfit from '../src/creatures/catalog/wolfit'
import { TICK_MS, momentAt, stepAtTime } from '../src/creatures/model/animation'
import { BURST_STILL_MS } from '../src/creatures/model/burst-scene'
import { CELL_HEIGHT, CELL_WIDTH, paint } from '../src/creatures/model/paint'
import type { Animation, Grid, Palette } from '../src/creatures/model/creature'
import { LAMPS, LAMP_PALETTE } from '../src/pet/lamp'
import { REDRAW_MS } from '../src/ui/panel/stroll'
import { toSvg } from '../src/ui/panel/svg'
import type { Mood } from '../types'
import { brailleOf } from './boxes'
import { test } from './kit'

const CELL = {
  plugin: 'sidelings',
  component: 'BesidePrompt',
  props: { maxColumns: 40, floatRows: 8, floatColumns: 40, isWorking: false, view: {} },
} as const
const PANE = {
  plugin: 'sidelings',
  component: 'Pane',
  requestId: 'feed',
  surface: 'terminal',
  props: { title: 'Feed', isFocused: true, bodyColumns: 100, placement: 'inline', scroll: { offset: 0, bodyRows: 16 }, view: {} },
} as const
const CARD = { ...PANE, requestId: 'stats', props: { ...PANE.props, placement: 'full', scroll: { offset: 0, bodyRows: 40 } } } as const
const BAND = {
  plugin: 'sidelings',
  component: 'AbovePrompt',
  surface: 'vscode',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 20, bodyColumns: 80, scroll: { offset: 0, bodyRows: 20 }, view: {} },
} as const

type Test = Parameters<Extract<Parameters<typeof test>[1], (...args: never[]) => unknown>>

const ROWS = dragon.height / CELL_HEIGHT
const COLUMNS = dragon.width / CELL_WIDTH
const BURST_ROWS = BURST_HEIGHT / CELL_HEIGHT
const { animation: SCENE, palette: COLOURS } = dragon.burst
const lengthOf = (animation: Animation) => animation.reduce((sum, { ms }) => sum + ms, 0)

/** The dragon is out, or another one, and does what it is told. */
function setUp($: Test[0], on: Test[1], pet = 'dragon') {
  const clock = mock.clock(on, { now: 1_000_000 })
  mock.store(on, { settings: { pet }, pets: { [pet]: 1, ghost: 2 }, bowl: { tokens: 1_000_000, days: {} } })
  const run = (args: string) => $.command.run({ command: 'sidelings', args, origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } })
  return { clock, run }
}

const textOf = (grid: Grid, palette: Palette = dragon.palette) => paint(grid, palette).flatMap(runs => runs.map(run => run.text)).join('')
const ofScene = (ms: number) => textOf(stepAtTime(SCENE, ms).grid, COLOURS)
const ofMood = (mood: Mood, ms = 0) => textOf(momentAt(dragon.animations[mood], ms, true).step.grid)

type Drawing = { find: (query: { type: 'Box' | 'Client'; in?: string; key?: string }) => Promise<{ text: string; props: Record<string, unknown> } | undefined>; drawn: (query?: { in: string }) => Promise<unknown> }
/** In characters, also where it is drawn in boxes, as in the desktop app. */
const shown = async (ui: Drawing) => (await ui.find({ type: 'Box', in: 'pet' }))?.text.replaceAll('\n', '') || brailleOf(await ui.drawn({ in: 'pet' }))
const sizeOf = async (ui: Drawing) => {
  const { props } = (await ui.find({ type: 'Client', key: 'pet' }))!
  return [props['width'], props['height']]
}
/** All that is drawn but the pet itself, so what it stands in and what is around it. What a button calls gets another number each time. */
const aroundPet = async (ui: Drawing) =>
  JSON.stringify(await ui.drawn(), (key, value) => (key === 'press' ? undefined : value?.type === 'Client' && value.props.key === 'pet' ? 'the pet' : value))

test('what plays once stays at its last step, however late', () => {
  const steps: Animation = [{ grid: ['A'], ms: 100 }, { grid: ['B'], ms: 50 }]
  expect([0, 99, 100, 149, 150, 10_000].map(ms => momentAt(steps, ms, true)).map(({ step, leftMs }) => [step.grid[0], leftMs])).toEqual([
    ['A', 100], ['A', 1], ['B', 50], ['B', 1], ['B', Infinity], ['B', Infinity],
  ])
  expect([150, 260].map(ms => momentAt(steps, ms)).map(({ step, leftMs }) => [step.grid[0], leftMs])).toEqual([['A', 100], ['B', 40]])
})

for (const site of ['terminal', 'desktop', 'a pane'] as const) {
  const mount = async ($: Test[0]) => (site === 'a pane' ? $.ui.mount(PANE) : $.ui.mount({ ...CELL, surface: site }))

  test(`joy on ${site} is the whole scene, three rows higher, and all else stays where it is`, async ($, on) => {
    const { run } = setUp($, on)
    const ui = await mount($)
    const before = await aroundPet(ui)
    expect(await sizeOf(ui)).toEqual([COLUMNS, ROWS])

    await run('petted')
    expect([await sizeOf(ui), await shown(ui)]).toEqual([[COLUMNS, ROWS + BURST_ROWS], ofScene(0)])
    expect(await aroundPet(ui)).toBe(before)
    for (let ms = TICK_MS; ms < lengthOf(SCENE); ms += TICK_MS) {
      await ui.advance(TICK_MS)
      expect([ms, (await shown(ui)) === ofScene(ms)]).toEqual([ms, true])
    }
    // The mood may end later than the drawing.
    await ui.advance(10 * TICK_MS)
    expect(await shown(ui)).toBe(ofScene(lengthOf(SCENE) - 1))
    await ui.unmount()
  })

  test(`each click on ${site} begins the scene again, where the pet stands`, async ($, on) => {
    const { clock, run } = setUp($, on)
    const ui = await mount($)
    await run('petted')
    const around = await aroundPet(ui)
    for (let click = 0; click < 3; click += 1) {
      await clock.advance(200)
      await ui.advance(200)
      expect(await shown(ui)).toBe(ofScene(200))
      await ui.pointer({ type: 'down', x: 4, y: BURST_ROWS, button: 'left', in: 'pet' })
      expect([await sizeOf(ui), await shown(ui), await aroundPet(ui)]).toEqual([[COLUMNS, ROWS + BURST_ROWS], ofScene(0), around])
    }
    await ui.unmount()
  })

  test(`a click on the burst over the pet on ${site} is none on the pet`, async ($, on) => {
    const { clock, run } = setUp($, on)
    const ui = await mount($)
    await run('petted')
    await clock.advance(200)
    await ui.advance(200)
    for (let y = 0; y < BURST_ROWS; y += 1) await ui.pointer({ type: 'down', x: 4, y, button: 'left', in: 'pet' })
    expect(await shown(ui)).toBe(ofScene(200))
    // Without one the same rows are the pet's.
    await run('hurt')
    await ui.pointer({ type: 'down', x: 4, y: 0, button: 'left', in: 'pet' })
    expect(await shown(ui)).toBe(ofScene(0))
    await ui.unmount()
  })

  test(`hurt, the grave and an open bubble on ${site} have no burst`, async ($, on) => {
    const { clock, run } = setUp($, on)
    const ui = await mount($)
    await run('pets dragon')
    expect(await ui.find({ key: 'bubble' })).toBeDefined()
    await run('petted')
    expect([await sizeOf(ui), await shown(ui)]).toEqual([[COLUMNS, ROWS], ofMood('petted')])
    for (const mood of ['hurt', 'grave'] as const) {
      await run(mood)
      expect([await sizeOf(ui), await shown(ui)]).toEqual([[COLUMNS, ROWS], ofMood(mood)])
    }
    await clock.advance(RISE_AFTER_MS)
    expect([await sizeOf(ui), await shown(ui)]).toEqual([[COLUMNS, ROWS], ofMood('risen')])
    await ui.unmount()
  })

  test(`with reduced motion the burst on ${site} is one picture with all in the air, and the grave stands`, async ($, on) => {
    const { run } = setUp($, on)
    const ui = await mount($)
    await ui.setMotionReduced(true)
    await run('petted')
    expect(await shown(ui)).toBe(ofScene(BURST_STILL_MS))
    await ui.advance(400)
    expect(await shown(ui)).toBe(ofScene(BURST_STILL_MS))
    await run('grave')
    expect(await shown(ui)).toBe(textOf(dragon.animations.grave.at(-1)!.grid))
    await ui.unmount()
  })
}

test('where the rows over the pet are few the top of the burst is cut, and with none it still plays around the pet', async ($, on) => {
  const { run } = setUp($, on)
  // The floor is level with the lower line of the prompt, so two of the rows of the pet are no higher than the upper one.
  const least = ROWS - 2 + BURST_ROWS
  const cut = (rows: number) => textOf(stepAtTime(SCENE, 0).grid.slice((BURST_ROWS - rows) * CELL_HEIGHT), COLOURS)
  for (const [surface, floatRows, burst] of [['terminal', least, 3], ['terminal', least - 1, 2], ['terminal', least - 2, 1], ['terminal', least - 3, 0], ['terminal', least - 4, 0], ['desktop', ROWS - 4 + BURST_ROWS, 3], ['desktop', ROWS - 5 + BURST_ROWS, 2], ['desktop', ROWS - 6 + BURST_ROWS, 1], ['desktop', ROWS - 7 + BURST_ROWS, 0]] as const) {
    const ui = await $.ui.mount({ ...CELL, surface, props: { ...CELL.props, floatRows } })
    await run('petted')
    expect([surface, floatRows, await sizeOf(ui), await shown(ui)]).toEqual([surface, floatRows, [COLUMNS, ROWS + burst], cut(burst)])
    await ui.unmount()
  }
  for (const [bodyRows, burst] of [[ROWS + BURST_ROWS, 3], [ROWS + BURST_ROWS - 1, 2], [ROWS + BURST_ROWS - 2, 1], [ROWS, 0]] as const) {
    const ui = await $.ui.mount({ ...PANE, props: { ...PANE.props, scroll: { offset: 0, bodyRows } } })
    await run('petted')
    expect([bodyRows, await sizeOf(ui)]).toEqual([bodyRows, [COLUMNS, ROWS + burst]])
    await ui.unmount()
  }
})

test('in a low window the rest of the burst plays on under the window, right over what the cell draws', async ($, on) => {
  const { run } = setUp($, on, 'wolfit')
  const { animation, palette } = wolfit.burst
  const petRows = wolfit.height / CELL_HEIGHT
  for (const [rows, floatRows, inCell] of [[21, 7, 1], [19, 6, 0]] as const) {
    const viewport = { columns: 120, rows, isFullscreen: true } as never
    const cell = await $.ui.mount({ ...CELL, surface: 'terminal', props: { ...CELL.props, floatRows }, viewport })
    const under = await $.ui.mount({ plugin: 'sidelings', component: 'Underlay', surface: 'terminal', props: { columns: 120, rows, isWorking: false, view: {} }, viewport })
    expect(await under.find({ type: 'Client', key: 'sky' })).toBeUndefined()
    await run('petted')
    for (const ms of [0, 200]) {
      if (ms > 0) await Promise.all([cell.advance(ms), under.advance(ms)])
      const grid = stepAtTime(animation, ms).grid
      const cut = (BURST_ROWS - inCell) * CELL_HEIGHT
      const sky = (await under.find({ type: 'Box', in: 'sky' }))?.text.replaceAll('\n', '')
      expect([rows, ms, sky, await shown(cell)]).toEqual([rows, ms, textOf(grid.slice(0, cut), palette), textOf(grid.slice(cut), palette)])
    }
    // One row of hints and the floor are under the pet.
    expect(JSON.stringify(await under.drawn())).toContain(`"bottom":${2 + petRows + inCell}`)
    await run('idle')
    expect(await under.find({ type: 'Client', key: 'sky' })).toBeUndefined()
    await cell.unmount()
    await under.unmount()
  }
})

test('a click on the tallest of all in the terminal brings its burst too', async ($, on) => {
  const { run } = setUp($, on, 'wolfit')
  const ui = await $.ui.mount({ ...CELL, surface: 'terminal' })
  await run('petted')
  const { animation, palette } = wolfit.burst
  expect(await sizeOf(ui)).toEqual([wolfit.width / CELL_WIDTH, wolfit.height / CELL_HEIGHT + 2])
  expect(await shown(ui)).toBe(textOf(stepAtTime(animation, 0).grid.slice(CELL_HEIGHT), palette))
  await ui.unmount()
})

test('the notice of an update, stacked on the prompt, takes no room from a burst', async ($, on) => {
  const { run } = setUp($, on)
  const ui = await $.ui.mount({ ...CELL, surface: 'terminal', props: { ...CELL.props, floatRows: 5 }, viewport: { columns: 120, rows: 50, isFullscreen: true } as never })
  await run('petted')
  expect(await sizeOf(ui)).toEqual([COLUMNS, ROWS + BURST_ROWS])
  await ui.unmount()
})

test('a burst or a lamp is drawn under a notice no higher than the pet, and not where a higher one would cut it', async ($, on) => {
  const { clock, run } = setUp($, on)
  const lamp = paint(LAMPS.bedtime!, LAMP_PALETTE)[1]!.map(({ text }) => text).join('')
  // The head is so many rows over the upper line of the prompt.
  for (const [stacked, hasRoom] of [[0, true], [ROWS - 2, true], [ROWS - 1, false]] as const) {
    const ui = await $.ui.mount({ ...CELL, surface: 'terminal', props: { ...CELL.props, floatRows: 8 - stacked }, viewport: { columns: 120, rows: 50, isFullscreen: true } as never })
    await run('petted')
    expect([stacked, await sizeOf(ui)]).toEqual([stacked, [COLUMNS, ROWS + (hasRoom ? BURST_ROWS : 0)]])
    await run('sleep')
    expect([stacked, (await ui.find({ type: 'Text', text: lamp })) !== undefined]).toEqual([stacked, hasRoom])
    await run('wake')
    await clock.advance(10_000)
    await ui.unmount()
  }
})

test('a burst that loses its room has its top cut, and plays on from where it was', async ($, on) => {
  const { run } = setUp($, on)
  const ui = await $.ui.mount({ ...CELL, surface: 'terminal' })
  await run('petted')
  await ui.advance(400)
  await ui.redraw({ ...CELL.props, floatRows: 3 })
  const cutAt = (ms: number) => textOf(stepAtTime(SCENE, ms).grid.slice(BURST_ROWS * CELL_HEIGHT), COLOURS)
  expect([await sizeOf(ui), await shown(ui)]).toEqual([[COLUMNS, ROWS], cutAt(400)])
  for (let ms = 400 + TICK_MS; ms < lengthOf(SCENE); ms += TICK_MS) {
    await ui.advance(TICK_MS)
    expect([ms, (await shown(ui)) === cutAt(ms)]).toEqual([ms, true])
  }
  await ui.unmount()
})

test('what is shown once does not begin again where the mood ends late', async ($, on) => {
  const { clock, run } = setUp($, on)
  const ui = await $.ui.mount({ ...CELL, surface: 'terminal', props: { ...CELL.props, floatRows: 3 } })
  for (const mood of ['petted', 'hurt', 'risen'] as const) {
    await run(mood)
    await ui.advance(lengthOf(dragon.animations[mood]) + 400)
    expect([mood, await shown(ui)]).toEqual([mood, ofMood(mood, Infinity)])
    await clock.advance(5_000)
  }
  await ui.unmount()
})

test('the last step of the pain and of the rising is seen before the mood ends', async ($, on) => {
  const { clock, run } = setUp($, on)
  const ui = await $.ui.mount({ ...CELL, surface: 'terminal' })
  for (const mood of ['hurt', 'risen'] as const) {
    await run(mood)
    const ms = lengthOf(dragon.animations[mood]) - TICK_MS
    await ui.advance(ms)
    await clock.advance(ms)
    expect([mood, await shown(ui)]).toEqual([mood, ofMood(mood, Infinity)])
    await clock.advance(5_000)
  }
  await ui.unmount()
})

test('another creature chosen in the middle of a burst greets in a drawing of its own size', async ($, on) => {
  const { run } = setUp($, on)
  const ui = await $.ui.mount({ ...CELL, surface: 'terminal' })
  await run('petted')
  await ui.advance(400)
  await run('pets ghost')
  const { ghost } = CREATURES
  expect([await sizeOf(ui), await shown(ui)]).toEqual([[ghost!.width / CELL_WIDTH, ghost!.height / CELL_HEIGHT], textOf(ghost!.animations.happy[0].grid, ghost!.palette)])
  await ui.unmount()
})

test('the pet on its card has joy, but no room for a burst', async ($, on) => {
  const { run } = setUp($, on)
  const ui = await $.ui.mount(CARD)
  const before = await sizeOf(ui)
  await run('petted')
  expect(await sizeOf(ui)).toEqual(before)
  expect((await ui.find({ type: 'Client', key: 'pet' }))?.props['props']).toMatchObject({ mood: 'petted' })
  expect(JSON.stringify((await ui.find({ type: 'Client', key: 'pet' }))?.props['props'])).not.toContain('hasBurst')
  await ui.unmount()
})

/** The pictures over the pet and of the pet itself. */
const pictures = async (ui: { findAll: (query: { type: 'Svg' }) => Promise<{ props: Record<string, unknown> }[]> }) => {
  const [above, pet] = (await ui.findAll({ type: 'Svg' })).map(({ props }) => ({ source: String(props['source']), height: props['height'] }))
  return { above: above!, pet: pet! }
}
const numberIn = (source: string) => Number(/ data-play="(\d+)"/.exec(source)?.[1])
/** Both parts of an animation, each in a picture as wide as the track and at the place of the pet. */
const partsOf = (animation: Animation, x: number, rowsAbove: number) => {
  const part = (cut: (grid: Grid) => Grid) => animation.map(step => ({ ...step, x, grid: cut(step.grid) })) as unknown as Animation
  const blank = Array<string>(rowsAbove - BURST_HEIGHT).fill('.'.repeat(dragon.width))
  return { above: part(grid => [...blank, ...grid.slice(0, BURST_HEIGHT)]), pet: part(grid => grid.slice(BURST_HEIGHT)) }
}
const placeOf = (source: string) => Number(/transform:translate\((\d+)px\)/.exec(source)?.[1])
const sizeIn = (source: string) => /viewBox="0 0 (\d+) (\d+)"/.exec(source)!.slice(1).map(Number) as [number, number]

test('in VS Code the scene is in both pictures, where the pet has stopped, and nothing grows', async ($, on) => {
  const { clock, run } = setUp($, on)
  const ui = await $.ui.mount(BAND)
  await clock.advance(11_000)
  const before = await pictures(ui)
  await run('petted')
  const now = await pictures(ui)
  expect([now.above.height, now.pet.height]).toEqual([before.above.height, before.pet.height])

  const x = placeOf(now.pet.source)
  const [width, rowsAbove] = sizeIn(now.above.source)
  expect([x > 0, x < width - dragon.width, sizeIn(before.above.source)]).toEqual([true, true, [width, rowsAbove]])
  const parts = partsOf(SCENE, x, rowsAbove)
  const still = partsOf([stepAtTime(SCENE, BURST_STILL_MS)], x, rowsAbove)
  const options = { width, isOnce: true, play: numberIn(now.pet.source) }
  expect(now.pet.source).toBe(toSvg(parts.pet, COLOURS, { ...options, still: still.pet[0] }))
  expect(now.above.source).toBe(toSvg(parts.above, COLOURS, { ...options, still: still.above[0] }))
  await ui.unmount()
})

// Review focus 5.
test('in VS Code each same click gives other pictures, and nothing else does', async ($, on) => {
  const { clock, run } = setUp($, on)
  const ui = await $.ui.mount(BAND)
  // Just before the strolling pet is to be drawn again.
  await clock.advance(REDRAW_MS - 100)
  for (const mood of ['petted', 'hurt', 'petted'] as const) {
    await run(mood)
    const first = await pictures(ui)
    await run(mood)
    const second = await pictures(ui)
    expect([mood, numberIn(second.pet.source) - numberIn(first.pet.source)]).toEqual([mood, 1])
    if (mood === 'petted') expect(numberIn(second.above.source)).toBe(numberIn(second.pet.source))
    // All that may have the band drawn again leaves the picture as it plays.
    for (const ms of [200, 300, 300]) {
      await clock.advance(ms)
      await ui.redraw()
      expect([mood, ms, await pictures(ui)]).toEqual([mood, ms, second])
    }
  }
  await ui.unmount()
})

test('in VS Code what clicks bring plays once, where the pet has stopped', async ($, on) => {
  const { clock, run } = setUp($, on)
  const ui = await $.ui.mount(BAND)
  await clock.advance(11_000)
  await run('petted')
  const x = placeOf((await pictures(ui)).pet.source)
  const blank = (await pictures(ui)).above.height
  const expectAt = async (mood: 'hurt' | 'grave' | 'risen') => {
    const { above, pet } = await pictures(ui)
    const animation = dragon.animations[mood].map(step => ({ ...step, x })) as unknown as Animation
    const still = mood === 'grave' ? animation.at(-1)! : animation[0]
    expect([mood, pet.source === toSvg(animation, dragon.palette, { width: sizeIn(pet.source)[0], isOnce: true, still, play: numberIn(pet.source) }), above.height]).toEqual([mood, true, blank])
    expect(above.source).not.toContain('data-play')
  }
  await run('hurt')
  await expectAt('hurt')
  await run('grave')
  await expectAt('grave')
  await clock.advance(RISE_AFTER_MS)
  await expectAt('risen')
  await ui.unmount()
})

test('in VS Code an open bubble and a burst never show together', async ($, on) => {
  const { run } = setUp($, on)
  const ui = await $.ui.mount(BAND)
  await run('pets dragon')
  const { above } = await pictures(ui)
  await run('petted')
  const now = await pictures(ui)
  expect([now.above.source, now.pet.source.includes('data-play')]).toEqual([above.source, true])
  expect(now.pet.source).toContain(`animation:${lengthOf(dragon.animations.petted)}ms`)
  expect(now.pet.source).toBe(
    toSvg(dragon.animations.petted.map(step => ({ ...step, x: placeOf(now.pet.source) })) as unknown as Animation, dragon.palette, { width: sizeIn(now.pet.source)[0], isOnce: true, play: numberIn(now.pet.source) }),
  )
  await ui.unmount()
})

// A test for each creature, as all in one take seconds.
for (const creature of Object.values(CREATURES)) {
  test(`the burst of ${creature.id} fits in pictures`, () => {
    const { animation, palette } = creature.burst
    const { above, pet } = partsOf(animation, 240 - creature.width, 60)
    const sizes = [above, pet].map(part => toSvg(part, palette, { width: 240, isOnce: true }).length)
    expect(Math.max(...sizes)).toBeLessThan(131_072)
  })
}

test('a survey of Claude Code takes the pet away from the prompt until it is gone', async ($, on) => {
  const { clock } = setUp($, on)
  const survey = (hasSurvey: boolean) => ({ ...BAND.props, hasSurvey })
  const cell = await $.ui.mount({ ...CELL, surface: 'terminal' })
  const band = await $.ui.mount({ ...BAND, surface: 'terminal', props: survey(false) })
  for (const isOpen of [true, false]) {
    await band.redraw(survey(isOpen))
    await clock.advance(1)
    expect([isOpen, (await cell.find({ type: 'Client', key: 'pet' })) === undefined]).toEqual([isOpen, isOpen])
  }
  await cell.unmount()
  await band.unmount()
})
