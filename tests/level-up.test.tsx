import { expect, mock } from 'claude-code/testing'

import { EXP_PER_CLICK, EXP_PER_REMARK } from '../src/exp-rules'
import { HURT_MS } from '../src/click-rules'
import rabbit from '../src/creatures/catalog/rabbit'
import { burstMsOf } from '../src/creatures/model/burst-scene'
import { BREATH_MS } from '../src/pet/speech'
import { linesFor } from '../src/pet/line'
import type { Growth } from '../src/pet/growth/level'
import type { Act } from '../types'
import { test } from './kit'

const BESIDE = { plugin: 'sidelings', component: 'BesidePrompt', props: { maxColumns: 40, floatRows: 8, floatColumns: 40, isWorking: false, view: {} } } as const
const BAND = {
  plugin: 'sidelings',
  component: 'AbovePrompt',
  surface: 'vscode',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 20, bodyColumns: 80, scroll: { offset: 0, bodyRows: 20 }, view: {} },
} as const
const SURFACES = ['terminal', 'desktop', 'vscode'] as const
const NEWS = 'LEVEL UP! Check /sidelings pets.'
const CONFETTI_MS = burstMsOf(rabbit.animations.petted)
const USAGE = { input_tokens: 100, output_tokens: 20, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 }
const FED = { bowl: { tokens: 1_000_000, days: {} } }
/** A minute of EXP and the pet is at the next level. */
const NEARLY: Growth = { level: 1, exp: 1499 }
const TOLD: Growth = { level: 2, exp: 1, hasNews: true }
const CALM: Growth = { level: 2, exp: 10 }

type Test = Parameters<Extract<Parameters<typeof test>[1], (...args: never[]) => unknown>>
type Surface = (typeof SURFACES)[number]

/** A rabbit that is out, with this in the store. `reply` is what the model answers. */
function start([$, on]: Test, growth: Growth | undefined, saved: Record<string, unknown> = {}, reply?: string) {
  const clock = mock.clock(on, { now: 1_000_000 })
  const entries = new Map<string, { value: unknown; version: number }>(
    Object.entries({ settings: { pet: 'rabbit' }, pets: { rabbit: 0 }, ...(growth && { growth }), ...saved }).map(([key, value]) => [key, { value, version: 1 }]),
  )
  on('store.get', (_, e) => entries.get(e.key) ?? { value: undefined, version: 0 })
  on('store.set', (_, e) => {
    const version = entries.get(e.key)?.version ?? 0
    if (e.ifVersion !== undefined && e.ifVersion !== version) return { value: { isSet: false, version } }
    entries.set(e.key, { value: e.value, version: version + 1 })
    return { value: { isSet: true, version: version + 1 } }
  })
  on('prompt.submit', (_, e) => ({ text: e.text }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  on('agent.list', () => ({ value: [] }))
  on('tool.call', () => ({ result: 'boom', isError: true }))
  const opened: string[] = []
  on('ui.open', (_, e) => {
    opened.push(e.id)
    return { value: { isPlaced: true } }
  })
  let calls = 0
  on('model.complete', () => {
    calls += 1
    return { value: reply === undefined ? { isAnswered: false, reason: 'empty-reply', usage: USAGE } : { isAnswered: true, text: reply, usage: USAGE } } as const
  })
  const acts: Act[] = []
  on('state.set', async (_, e, next) => {
    const written = await next(e)
    if (e.key === 'act') acts.push(e.value as Act)
    return written
  })
  let turns = 0
  const mount = (surface: Surface) => (surface === 'vscode' ? $.ui.mount(BAND) : $.ui.mount({ ...BESIDE, surface }))
  return {
    clock,
    acts,
    opened,
    calls: () => calls,
    growth: () => entries.get('growth')?.value,
    /** Writes the growth as another session would, of which this one hears nothing. */
    writeGrowth: (growth: Growth) => entries.set('growth', { value: growth, version: (entries.get('growth')?.version ?? 0) + 1 }),
    mount,
    run: (args: string) => $.command.run({ command: 'sidelings', args, origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } }),
    prompt: () => $.prompt.submit({ text: 'fix the login', wait: false, origin: { kind: 'composer' } } as never),
    fail: () => $.tool.call({ tool: 'Bash', command: 'false' }),
    turn: (more: Record<string, unknown> = {}) => {
      turns += 1
      return $.turn.complete({ answer: 'Here it is.', durationMs: 120_000, isAborted: false, turnId: `t${turns}`, reason: 'answer', usage: USAGE, ...more } as never)
    },
    /** What is in the bubble on the screen. */
    said: async (surface: Surface = 'terminal') => {
      const ui = await mount(surface)
      const text =
        surface === 'vscode'
          ? String((await ui.findAll({ type: 'Svg' }))[0]?.props.alt)
          : ((await ui.find({ key: 'bubble' })) && (surface === 'desktop' ? (await ui.findAll({ type: 'Text', in: 'bubble' })).map(line => line.text).join(' ') : (await ui.find({ type: 'Box', in: 'bubble' }))?.text))?.replace(/[│╭╮╰╯─\s]+/g, ' ').trim()
      await ui.unmount()
      return text || undefined
    },
  }
}

for (const surface of SURFACES) {
  test(`a turn that brings a level shows the bubble once the confetti is over, on ${surface}`, async (...args) => {
    const { turn, growth, acts, clock, said } = start(args, NEARLY)
    await turn()
    expect(growth()).toEqual({ level: 2, exp: 1, hasNews: true })
    expect(acts.at(-1)).toMatchObject({ mood: 'petted', hasBurst: true })
    expect(await said(surface)).toBeUndefined()
    await clock.advance(CONFETTI_MS)
    expect(await said(surface)).toBe(NEWS)
  })

  test(`a click closes the news for good and opens nothing, on ${surface}`, async (...args) => {
    const { mount, said, growth, opened } = start(args, TOLD)
    const ui = await mount(surface)
    if (surface === 'vscode' || !('pointer' in ui)) await ui.press({ key: 'close-0', link: { href: 'https://close.invalid' } })
    else await ui.pointer({ type: 'down', x: 2, y: 1, button: 'left', in: 'bubble' })
    await ui.unmount()
    expect([growth(), await said(surface), opened]).toEqual([{ level: 2, exp: 1 }, undefined, []])
  })
}

test('the news stays however long it takes, also where the pets are opened', async (...args) => {
  const { clock, run, said, growth } = start(args, TOLD)
  expect(await said()).toBe(NEWS)
  await clock.advance(24 * 3_600_000)
  await run('pets')
  expect([await said(), growth()]).toEqual([NEWS, TOLD])
})

test('the news comes back after a beating and after bed', async (...args) => {
  const { clock, run, said } = start(args, TOLD)
  await run('hurt')
  expect(await said()).toBeUndefined()
  await clock.advance(HURT_MS)
  expect(await said()).toBe(NEWS)
  await run('grave')
  expect(await said()).toBeUndefined()
  await clock.advance(60_000)
  expect(await said()).toBe(NEWS)
  await run('sleep')
  await clock.advance(60_000)
  expect(await said()).toBeUndefined()
  await run('wake')
  expect(await said()).toBe(NEWS)
})

test('nothing else is said and nothing is paid until the news is closed, but EXP grows', async (...args) => {
  const { fail, prompt, turn, calls, said, growth, clock } = start(args, TOLD, FED, 'Arr.')
  await fail()
  await prompt()
  await turn()
  await clock.advance(60_000)
  expect([calls(), await said()]).toEqual([0, NEWS])
  expect(growth()).toEqual({ level: 2, exp: 3, hasNews: true })
})

test('an open bubble stays until it is closed, then the news comes', async (...args) => {
  const { run, turn, said, clock, growth } = start(args, NEARLY)
  await run('pets rabbit')
  const greeting = await said()
  expect(linesFor(rabbit, 'en', 'hello')).toContain(greeting)
  await turn()
  expect(growth()).toMatchObject({ hasNews: true })
  await clock.advance(CONFETTI_MS)
  expect(await said()).toBe(greeting)
  await clock.advance(8_000)
  expect(await said()).toBe(NEWS)
})

test('its own words bring EXP, and those written for it none', async (...args) => {
  const { prompt, growth, calls, clock } = start(args, CALM, FED, 'Arr.')
  await prompt()
  await clock.advance(BREATH_MS)
  expect([calls(), growth()]).toEqual([1, { ...CALM, exp: CALM.exp + EXP_PER_REMARK }])
})

test('a remark the model did not answer brings none', async (...args) => {
  const { prompt, growth, calls, clock } = start(args, CALM, FED)
  await prompt()
  await clock.advance(BREATH_MS)
  expect([calls(), growth()]).toEqual([1, CALM])
})

test('a joyful click brings EXP, a beating nothing more', async (...args) => {
  const { run, growth, clock, acts } = start(args, CALM)
  for (let count = 0; count < 15; count += 1) {
    await clock.advance(100)
    await run('pet')
  }
  expect(acts.map(({ mood }) => mood)).toContain('hurt')
  expect(growth()).toEqual({ ...CALM, exp: CALM.exp + EXP_PER_CLICK, clickedAt: 1_000_100 })
})

test('a click may bring the level too', async (...args) => {
  const { run, growth, clock, said } = start(args, NEARLY)
  await clock.advance(1_000)
  await run('pet')
  expect(growth()).toMatchObject({ level: 2, exp: 1, hasNews: true })
  await clock.advance(CONFETTI_MS)
  expect(await said()).toBe(NEWS)
})

test('a turn that was stopped counts too, one of an agent and a full bowl do not', async (...args) => {
  const { turn, run, growth } = start(args, CALM)
  await turn({ reason: 'aborted', isAborted: true, durationMs: 60_000 })
  expect(growth()).toEqual({ ...CALM, exp: CALM.exp + 1 })
  await turn({ agentId: 'a1' })
  await run('feed 50k')
  expect(growth()).toEqual({ ...CALM, exp: CALM.exp + 1 })
})

test('a hidden pet brings nothing and tells nothing', async (...args) => {
  const { turn, run, growth, said } = start(args, TOLD, { settings: { pet: 'rabbit', isHidden: true } })
  await turn()
  await run('pet')
  expect([growth(), await said()]).toEqual([TOLD, undefined])
})

test('a session that starts later shows the news while the egg is not open, and not after', async (...args) => {
  const [$, on] = args
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.register', () => ({ value: { command: 'sidelings' } }))
  const { said, writeGrowth } = start(args, TOLD)
  await $.session.start({ cwd: '/work', surface: 'terminal', isInteractive: true })
  expect(await said()).toBe(NEWS)
  // Opened in another session meanwhile.
  writeGrowth({ level: 2, exp: 1 })
  expect(await said()).toBeUndefined()
})

test('its own words that bring a level are said, and the news after them', async (...args) => {
  const { prompt, said, clock, growth } = start(args, { level: 1, exp: 1500 - EXP_PER_REMARK }, FED, 'Arr.')
  await prompt()
  await clock.advance(BREATH_MS)
  expect(growth()).toMatchObject({ level: 2, hasNews: true })
  await clock.advance(CONFETTI_MS + BREATH_MS)
  expect(await said()).toBe('Arr.')
})
