import { expect, mock } from 'claude-code/testing'

import { CREATURES } from '../src/creatures/catalog'
import { eggGrid } from '../src/creatures/model/egg'
import { CELL_HEIGHT, CELL_WIDTH } from '../src/creatures/model/paint'
import { wordsIn } from '../src/words'
import { test } from './kit'

const BESIDE = { plugin: 'sidelings', component: 'BesidePrompt', props: { maxColumns: 40, floatRows: 8, floatColumns: 40, isWorking: false, view: {} } } as const
const BAND = {
  plugin: 'sidelings',
  component: 'AbovePrompt',
  surface: 'vscode',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 20, bodyColumns: 80, scroll: { offset: 0, bodyRows: 20 }, view: {} },
} as const
const { eggFirst } = wordsIn('en')

type Test = Parameters<Extract<Parameters<typeof test>[1], (...args: never[]) => unknown>>

function start([$, on]: Test, saved: Record<string, unknown> = {}) {
  mock.clock(on, { now: 1_000_000 })
  const entries = new Map(Object.entries(saved))
  on('store.get', (_, e) => ({ value: entries.get(e.key), version: entries.has(e.key) ? 1 : 0 }))
  on('store.set', (_, e) => {
    entries.set(e.key, e.value)
    return { value: { isSet: true, version: 1 } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.register', () => ({ value: { command: 'sidelings' } }))
  on('agent.list', () => ({ value: [] }))
  on('tool.call', () => ({ result: 'boom', isError: true }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  const toasts: string[] = []
  on('ui.toast', (_, e) => {
    toasts.push(String(e.text))
    return { value: undefined }
  })
  let calls = 0
  on('model.complete', () => {
    calls += 1
    return { deny: 'not in this test' }
  })
  return {
    toasts,
    saved: (key: string) => entries.get(key),
    calls: () => calls,
    begin: () => $.session.start({ cwd: '/work', surface: 'terminal', isInteractive: true }),
    run: async (args: string) => (await $.command.run({ command: 'sidelings', args, origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } }))?.text,
    fail: () => $.tool.call({ tool: 'Bash', command: 'false' }),
    turn: () => $.turn.complete({ answer: 'Here.', durationMs: 60_000, isAborted: false, turnId: 't', reason: 'answer', usage: {} } as never),
  }
}

for (const [size, width, height] of [['small', 30, 32], ['large', 34, 36]] as const) {
  test(`a ${size} egg is whole cells, closed, and the same on both sides`, () => {
    const egg = eggGrid(size)
    expect([egg.length, new Set(egg.map(row => row.length)).size, egg[0]?.length]).toEqual([height, 1, width])
    expect([width % CELL_WIDTH, height % CELL_HEIGHT]).toEqual([0, 0])
    const outline = egg.map(row => row.replace(/[^S]/g, '.'))
    expect(outline.map(row => [...row].reverse().join(''))).toEqual(outline)
    // It stands on the floor, and has spots within its shell.
    expect([egg.at(-1)?.includes('S'), egg.join('').includes('D')]).toEqual([true, true])
    expect(egg.filter(row => /D/.test(row)).every(row => /S.*D.*S/.test(row))).toBe(true)
  })
}

test('an egg cracks more and more, and light comes out of it', () => {
  const lit = (look: Parameters<typeof eggGrid>[1]) => eggGrid('large', look).join('').replace(/[^L]/g, '').length
  expect(lit({})).toBe(0)
  expect(lit({ cracks: 0.1 })).toBeGreaterThan(0)
  expect(lit({ cracks: 1 })).toBeGreaterThan(lit({ cracks: 0.5 }))
  expect(lit({ cracks: 1, light: 0.36 })).toBeGreaterThan(lit({ cracks: 1 }))
})

test('somebody new is told of the egg, is given nobody, and has nobody beside the prompt', async ($, on) => {
  const { begin, toasts, saved } = start([$, on])
  await begin()
  expect([saved('growth'), saved('pets'), toasts]).toEqual([{ level: 2, exp: 0 }, undefined, [eggFirst]])
  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...BESIDE, surface })
    expect(await ui.find({ type: 'Client' })).toBeUndefined()
    await ui.unmount()
  }
})

test('with no pet the panel has the buttons that need none, and what to do', async ($, on) => {
  const { begin } = start([$, on])
  await begin()
  const ui = await $.ui.mount(BAND)
  expect((await ui.findAll({ type: 'Button' })).map(({ key }) => key)).toEqual(['pets', 'profile'])
  expect([await ui.find({ key: 'settings' }), await ui.find({ type: 'Text', text: eggFirst })].map(one => one !== undefined)).toEqual([true, true])
  expect(await ui.find({ type: 'Svg' })).toBeUndefined()
  await ui.unmount()
})

test('what is for a pet asks for the egg to be opened first, and the rest goes on', async (...args) => {
  const { begin, run, saved } = start(args)
  await begin()
  for (const asked of ['feed', 'feed 50k', 'punish', 'stats', 'pet', 'sleep', 'wake', 'happy', 'grave', 'risen', 'pets rabbit']) expect([asked, await run(asked)]).toEqual([asked, eggFirst])
  expect([saved('bowl'), saved('settings')]).toEqual([undefined, undefined])
  expect(await run('language pl')).toContain('Polski')
  expect(await run('profile')).toBe(wordsIn('pl').profileOpen)
})

for (const surface of ['terminal', 'desktop', 'vscode'] as const) {
  test(`with no pet there is none on the profile, on ${surface}`, async ($, on) => {
    const { begin } = start([$, on])
    await begin()
    const props = { title: 'Profile', isFocused: true, bodyColumns: 120, placement: 'full', scroll: { offset: 0, bodyRows: 40 }, view: {} } as const
    const ui = await $.ui.mount({ plugin: 'sidelings', component: 'Pane', requestId: 'profile', surface, props })
    expect([await ui.find({ key: 'frame' }), await ui.find({ key: 'portrait' })].map(one => one !== undefined)).toEqual([true, false])
    await ui.unmount()
  })
}

test('with no pet no model is asked and no time is counted for one', async (...args) => {
  const { begin, fail, turn, calls, saved } = start(args, { bowl: { tokens: 1_000_000, days: {} } })
  await begin()
  await fail()
  await turn()
  expect([calls(), saved('together'), saved('growth')]).toEqual([0, undefined, { level: 2, exp: 0 }])
})

test('who wants to see nobody is not told of the egg at every start', async (...args) => {
  const { begin, run, toasts } = start(args)
  await run('pets hide')
  await begin()
  expect(toasts).toEqual([])
})

test('an owned creature that left the catalog is followed by the oldest there is', async ($, on) => {
  start([$, on], { pets: { gone: 1, owl: 3, goose: 2 }, settings: { pet: 'gone' } })
  const ui = await $.ui.mount({ ...BESIDE, surface: 'terminal' })
  expect((await ui.find({ key: 'pet' }))?.props.props).toMatchObject({ creature: 'goose' })
  expect(CREATURES['gone']).toBeUndefined()
  await ui.unmount()
})
