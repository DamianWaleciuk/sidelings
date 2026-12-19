import { expect, mock } from 'claude-code/testing'

import { BUBBLE_RANGE, FAST_MS } from '../src/click-rules'
import { paint } from '../src/creatures/model/paint'
import { sadMsOf } from '../src/pet/nature'
import rabbit from '../src/creatures/catalog/rabbit'
import type { Grid } from '../src/creatures/model/creature'
import type { Mood } from '../types'
import { brailleOf } from './boxes'
import { test } from './kit'

const CELL = {
  plugin: 'sidelings',
  component: 'BesidePrompt',
  props: { maxColumns: 40, floatRows: 8, floatColumns: 40, isWorking: false, view: {} },
} as const

const SURFACES = ['terminal', 'desktop'] as const

/** The text a grid comes to, as the whole pet reads on screen. */
const textOf = (grid: Grid) => paint(grid, rabbit.palette).flatMap(runs => runs.map(run => run.text)).join('')
const frame = (mood: Mood, step: number) => textOf(rabbit.animations[mood][step]!.grid)

type Drawing = { find: (query: { type: 'Box'; in: string }) => Promise<{ text: string } | undefined>; drawn: (query?: { in: string }) => Promise<unknown> }
/** In characters, also where it is drawn in boxes, as in the desktop app. */
const shown = async (ui: Drawing) => (await ui.find({ type: 'Box', in: 'pet' }))?.text.replaceAll('\n', '') || brailleOf(await ui.drawn({ in: 'pet' }))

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

  await clock.advance(sadMsOf(rabbit.nature))
  expect(await shown(ui)).toBe(frame('idle', 0))

  await clock.advance(60_000)
  expect(await shown(ui)).toBe(frame('bored', 0))
  await ui.unmount()
})

type Focus = 'focused' | 'blurred' | 'unknown'
type On = Parameters<Extract<Parameters<typeof test>[1], (...args: never[]) => unknown>>[1]

/** Has the host tell of this focus of the window. */
const focusOn = (on: On, focus: Focus | undefined) => on('state.get', { plugin: 'engine', key: 'focus' }, () => ({ value: { value: focus, version: 1 } }))

/** The moods shown, as they come. */
function moodsOn(on: On): Mood[] {
  const moods: Mood[] = []
  on('state.set', { plugin: 'sidelings', key: 'act' }, (_, e, next) => {
    moods.push((e.value as { mood: Mood }).mood)
    return next(e)
  })
  return moods
}

const idle = { command: 'sidelings', args: 'idle', origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } } as const
/** The minute until it is bored, and the two until a nap. */
const ROUND_MS = 3 * 60_000
/** The same, after the mood asked for. */
const UNTIL_NAP = 4_000 + ROUND_MS

test('with nothing happening the pet naps only while the window is known to have no focus', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on)
  focusOn(on, 'blurred')
  const moods = moodsOn(on)
  const ui = await $.ui.mount({ ...CELL, surface: 'terminal' })
  await $.command.run(idle)
  await ui.setWindowFocused(false)
  await clock.advance(UNTIL_NAP)
  await ui.advance(40)
  expect(moods.slice(-2)).toEqual(['bored', 'sleep'])

  // However short the person was away, it does not sleep on in front of them.
  await ui.setWindowFocused(true)
  await ui.advance(40)
  expect(moods.at(-1)).toBe('happy')
  await clock.advance(4_000)
  expect(moods.slice(-3)).toEqual(['sleep', 'happy', 'idle'])
  await ui.unmount()
})

for (const focus of ['focused', 'unknown', undefined] as const) {
  test(`with the focus ${focus ?? 'not told'} the pet never naps, but is bored again and again and speaks`, async ($, on) => {
    const clock = mock.clock(on)
    mock.store(on, { bowl: { tokens: 1_000_000, days: {} } })
    on('model.complete', () => ({ value: { isAnswered: false, reason: 'empty-reply', usage: { input_tokens: 0, output_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 } } }) as const)
    focusOn(on, focus)
    const moods = moodsOn(on)
    let bubbles = 0
    on('state.set', async (_, e, next) => {
      if (e.plugin === 'sidelings' && e.key === 'bubble' && e.value !== null) bubbles += 1
      return next(e)
    })
    const ui = await $.ui.mount({ ...CELL, surface: 'terminal' })
    await $.command.run(idle)
    // Chance decides each time whether it speaks; that it never does in all of them does not happen.
    for (let round = 0; round < 20; round += 1) await clock.advance(ROUND_MS)
    expect(moods).not.toContain('sleep')
    expect(moods.filter(mood => mood === 'bored').length).toBeGreaterThan(15)
    expect(bubbles).toBeGreaterThan(0)
    await ui.unmount()
  })
}

test('however long Claude works, the pet is not bored and says nothing about a person who does nothing', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on)
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  const moods = moodsOn(on)
  const opened: string[] = []
  on('state.set', { plugin: 'sidelings', key: 'bubble' }, (_, e, next) => {
    if (e.value !== null) opened.push((e.value as { text: string }).text)
    return next(e)
  })
  const ui = await $.ui.mount({ ...CELL, surface: 'terminal' })
  await $.turn.start({ text: 'build it', turnId: 'turn' })
  await clock.advance(10 * 60_000)
  expect(moods).not.toContain('bored')
  // It tells of its scenes.
  const { lines, personality } = rabbit
  expect(opened.length).toBeGreaterThan(0)
  expect(opened.filter(text => [...lines.en.idle, ...personality.kind, ...personality.poke, ...personality.roast].includes(text))).toEqual([])

  // Stopped by the person, so nothing is celebrated, and from then on time counts again.
  await $.turn.complete({ answer: '', durationMs: 1_000, isAborted: true, turnId: 'turn', reason: 'aborted' })
  await clock.advance(60_000)
  expect(await shown(ui)).toBe(frame('bored', 0))
  await ui.unmount()
})

test('with nobody looking the rabbit is bored, and glad when the person is back after a while', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on)
  const ui = await $.ui.mount({ ...CELL, surface: 'terminal' })
  await ui.setWindowFocused(false)
  expect(await shown(ui)).toBe(frame('bored', 0))

  // A glance away is not worth a greeting.
  await ui.advance(5_000)
  await ui.setWindowFocused(true)
  await ui.advance(40)
  expect(await shown(ui)).toBe(frame('idle', 0))

  await ui.setWindowFocused(false)
  await ui.advance(30_000)
  await ui.setWindowFocused(true)
  await ui.advance(40)
  expect(await shown(ui)).toBe(frame('happy', 0))
  await clock.advance(4_000)
  expect(await shown(ui)).toBe(frame('idle', 0))
  await ui.unmount()
})

test('the rabbit chews when fed', async ($, on) => {
  mock.clock(on)
  mock.store(on)
  const ui = await $.ui.mount({ ...CELL, surface: 'terminal' })
  await $.command.run({ command: 'sidelings', args: 'feed 50k', origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } })
  expect(await shown(ui)).toBe(frame('eat', 0))
  await ui.unmount()
})

test('the favourite dish makes the rabbit happy after it has eaten', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on)
  const ui = await $.ui.mount({ ...CELL, surface: 'terminal' })
  await $.command.run({ command: 'sidelings', args: `feed ${rabbit.nature.favourite}`, origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } })
  expect(await shown(ui)).toBe(frame('eat', 0))
  await clock.advance(4_000)
  expect(await shown(ui)).toBe(frame('happy', 0))
  await clock.advance(4_000)
  expect(await shown(ui)).toBe(frame('idle', 0))
  await ui.unmount()
})

test('the rabbit grumbles at work it dislikes, also once the turn has started', async ($, on) => {
  mock.clock(on)
  mock.store(on)
  on('prompt.submit', (_, e) => ({ text: e.text }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  const ui = await $.ui.mount({ ...CELL, surface: 'terminal', props: { ...CELL.props, isWorking: true } })
  await $.prompt.submit({ text: 'quickly, this is urgent', wait: false, origin: { kind: 'composer' } })
  expect(await shown(ui)).toBe(frame('grumpy', 0))
  await $.turn.start({ text: 'quickly, this is urgent', turnId: 'turn' })
  expect(await shown(ui)).toBe(frame('grumpy', 0))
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

test('a pane above the prompt takes the pet and its bubble on top of it, and gives it back', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on)
  let unmountPane = async () => {}
  on('ui.close', async () => {
    await unmountPane()
    return { value: undefined }
  })
  on('ui.panes', () => ({ value: [] }))
  const props = { title: 'Feed', isFocused: true, bodyColumns: 100, placement: 'inline', scroll: { offset: 0, bodyRows: 16 }, view: {} } as const
  const beside = await $.ui.mount({ ...CELL, surface: 'terminal' })
  const pane = await $.ui.mount({ plugin: 'sidelings', component: 'Pane', requestId: 'feed', surface: 'terminal', props })
  unmountPane = () => pane.unmount()
  await clock.advance(1)
  expect(await beside.find({ key: 'pet' })).toBeUndefined()
  // Petting brings a bubble at a click drawn by chance.
  for (let count = 0; count < BUBBLE_RANGE[1] && (await pane.find({ key: 'bubble' })) === undefined; count += 1) {
    await clock.advance(FAST_MS + 1)
    await pane.pointer({ type: 'down', x: 4, y: 4, button: 'left', in: 'pet' })
  }
  expect(await pane.find({ key: 'bubble' })).toBeDefined()

  // Beside the transcript it covers nothing.
  await pane.redraw({ ...props, placement: 'dock' })
  await clock.advance(1)
  expect(await pane.find({ key: 'pet' })).toBeUndefined()
  expect(await beside.find({ key: 'pet' })).toBeDefined()

  await pane.redraw(props)
  await clock.advance(1)
  expect(await beside.find({ key: 'pet' })).toBeUndefined()
  await pane.press({ key: 'close' })
  expect(await beside.find({ key: 'pet' })).toBeDefined()
  await beside.unmount()
})
