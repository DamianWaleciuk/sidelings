import { expect, mock, test } from 'claude-code/testing'

import { BUBBLE_RANGE, FAST_MS, GRAVE_RANGE, HURT_FROM, HURT_MS, RISE_AFTER_MS } from '../src/click-rules'
import { CREATURES } from '../src/creatures/catalog'
import dragon from '../src/creatures/catalog/dragon'
import ghost from '../src/creatures/catalog/ghost'
import { burstMsOf } from '../src/creatures/model/burst-scene'
import type { Animation } from '../src/creatures/model/creature'
import { CELL_WIDTH } from '../src/creatures/model/paint'
import { linesFor } from '../src/pet/line'
import { PET_MARGIN, ROWS } from '../src/ui/styles/terminal'
import type { Act, Bubble, Mood } from '../types'

const CELL = {
  plugin: 'sidelings',
  component: 'BesidePrompt',
  surface: 'terminal',
  props: { maxColumns: 40, floatRows: 8, floatColumns: 40, isWorking: false, view: {} },
} as const

type Test = Parameters<Extract<Parameters<typeof test>[1], (...args: never[]) => unknown>>
type Engine = Test[0]
type On = Test[1]

/** A gap that goes on with a row, well within what is fast. */
const FAST = Math.floor(FAST_MS / 5)
/** A gap that ends any row. */
const CALM = FAST_MS + HURT_MS
const FULL_BOWL = { tokens: 1_000_000, days: {} }
const USAGE = { input_tokens: 700, output_tokens: 20, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 }
const RISEN = dragon.lines.en.risen

const lengthOf = (animation: Animation) => animation.reduce((sum, { ms }) => sum + ms, 0)
const RISING_MS = lengthOf(dragon.animations.risen)

const typed = (text: string) => ({ text, wait: false, origin: { kind: 'composer' } }) as const

/** Something to wait for until it is let go. */
function gate(): { until: Promise<void>; letGo: () => void } {
  let letGo = () => {}
  const until = new Promise<void>(resolve => (letGo = resolve))
  return { until, letGo: () => letGo() }
}

/**
 * A dragon that is out, what it does and says as its state is written, and the
 * store it shares with other sessions. The draws are chance here, as no test can
 * replace `Math.random`, so clicks are counted until something comes of them.
 */
function watch($: Engine, on: On, { bowl = FULL_BOWL, pet = 'dragon' } = {}) {
  const clock = mock.clock(on, { now: 1_000_000 })
  const entries = new Map<string, { value: unknown; version: number }>(
    Object.entries({ settings: { pet }, pets: { dragon: 1, beaver: 2, ghost: 3 }, bowl }).map(([key, value]) => [key, { value, version: 1 }]),
  )
  /** What is done to a read of the key, after this many others of it. */
  let trap: { key: string; skip: number; spring: () => Promise<void> } | undefined
  on('store.get', async (_, e) => {
    const read = entries.get(e.key) ?? { value: undefined, version: 0 }
    if (trap?.key !== e.key) return read
    if (trap.skip > 0) trap.skip -= 1
    else {
      const { spring } = trap
      trap = undefined
      await spring()
    }
    return read
  })
  on('store.set', (_, e) => {
    const version = entries.get(e.key)?.version ?? 0
    if (e.ifVersion !== undefined && e.ifVersion !== version) return { value: { isSet: false, version } }
    entries.set(e.key, { value: e.value, version: version + 1 })
    return { value: { isSet: true, version: version + 1 } }
  })

  const acts: Act[] = [{ mood: 'idle', id: 0 }]
  let bubble: Bubble | null = null
  let heldMood: { mood: Mood; until: Promise<void> } | undefined
  on('state.set', async (_, e, next) => {
    if (e.key === 'act' && heldMood?.mood === (e.value as Act).mood) {
      const { until } = heldMood
      heldMood = undefined
      await until
    }
    const written = await next(e)
    if (e.key === 'act' && acts.at(-1)?.id !== (e.value as Act).id) acts.push(e.value as Act)
    if (e.key === 'bubble') bubble = e.value as Bubble | null
    return written
  })

  const run = (args: string) => $.command.run({ command: 'sidelings', args, origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } })
  const act = () => acts.at(-1)!
  const click = async (gap: number) => {
    await clock.advance(gap)
    await run('pet')
    return act()
  }
  return {
    clock,
    run,
    act,
    click,
    said: () => bubble?.text,
    moodsSince: (id: number): Mood[] => acts.filter(one => one.id > id).map(({ mood }) => mood),
    /** Writes to the settings as another session would, of which this one hears nothing. */
    changeElsewhere: (change: object) => {
      const { value, version } = entries.get('settings')!
      entries.set('settings', { value: { ...(value as object), ...change }, version: version + 1 })
    },
    /** Has a read of the key, the next or after some others, answer only once it is let go, with what there is as it is asked. */
    holdRead: (key: string, skip = 0) => {
      const { until, letGo } = gate()
      trap = { key, skip, spring: () => until }
      return letGo
    },
    /** Has a read of the key fail, the next or after some others. */
    failRead: (key: string, skip = 0) => {
      trap = { key, skip, spring: () => Promise.reject(new Error('no store')) }
    },
    /** Has the next time the mood is written wait until it is let go. */
    holdMood: (mood: Mood) => {
      const { until, letGo } = gate()
      heldMood = { mood, until }
      return letGo
    },
    /** Clicks fast until the grave stands, and answers how many clicks it took. */
    kill: async () => {
      for (let count = 1; count <= GRAVE_RANGE[1]; count += 1) if ((await click(FAST)).mood === 'grave') return count
      throw new Error('no grave')
    },
  }
}

test('a click brings joy with a burst, and at the drawn one a bubble without it', async ($, on) => {
  const { click, said } = watch($, on)
  let count = 0
  while (said() === undefined && count < BUBBLE_RANGE[1]) {
    count += 1
    const { mood, hasBurst = false } = await click(CALM)
    expect([mood, hasBurst]).toEqual(['petted', said() === undefined])
  }
  expect([count >= BUBBLE_RANGE[0], linesFor(dragon, 'en', 'pet').includes(said() ?? '')]).toEqual([true, true])

  // Joy with no burst as long as the bubble is open.
  const { mood, hasBurst = false } = await click(FAST_MS + 1)
  expect([mood, hasBurst]).toEqual(['petted', false])
})

test('joy is played to its end, then the pet idles', async ($, on) => {
  const { click, clock, act } = watch($, on)
  await click(CALM)
  await clock.advance(burstMsOf(dragon.animations.petted) - 1)
  expect(act().mood).toBe('petted')
  await clock.advance(1)
  expect(act().mood).toBe('idle')
})

test('a fast row hurts, with no bubble and no burst, and the pet gets over it', async ($, on) => {
  const { click, clock, act, said } = watch($, on)
  for (let count = 1; count < HURT_FROM; count += 1) expect((await click(FAST)).mood).toBe('petted')
  const { mood, hasBurst = false } = await click(FAST)
  expect([mood, hasBurst, said()]).toEqual(['hurt', false, undefined])
  await clock.advance(HURT_MS - 1)
  expect(act().mood).toBe('hurt')
  await clock.advance(1)
  expect(act().mood).toBe('idle')
})

test('the grave closes the bubble, waits from the last click on it, and the pet rises with a line', async ($, on) => {
  const { kill, click, run, clock, act, said } = watch($, on)
  await run('pets dragon')
  expect(said()).toBeDefined()
  const clicks = await kill()
  expect([clicks >= GRAVE_RANGE[0], said()]).toEqual([true, undefined])

  const { id } = act()
  await clock.advance(RISE_AFTER_MS - 1)
  await run('pet')
  await clock.advance(RISE_AFTER_MS - 1)
  expect([act(), said()]).toEqual([{ mood: 'grave', id }, undefined])
  await clock.advance(1)
  expect(act()).toEqual({ mood: 'risen', id: id + 1 })

  // Coming out, it is not to be clicked yet, and says nothing.
  await clock.advance(RISING_MS - 1)
  await run('pet')
  expect([act(), said()]).toEqual([{ mood: 'risen', id: id + 1 }, undefined])
  await clock.advance(1)
  expect(act().mood).toBe('idle')
  expect(RISEN).toContain(said())

  // All counts start again.
  for (let count = 1; count < HURT_FROM; count += 1) expect((await click(FAST)).mood).toBe('petted')
  expect((await click(FAST)).mood).toBe('hurt')
})

test('no click beside the pet or on a blank of it goes through to the line of text under it', async ($, on) => {
  const { act } = watch($, on)
  const ui = await $.ui.mount(CELL)
  const before = act()
  // The host gives a click on a plain blank, or on a text in no `Client`, to what is under it, and the third in a row marks that line.
  const drawn = async (key: string) => (await ui.find({ type: 'Box', in: key }))?.text
  for (const key of ['pet', 'ground', 'floor-line', 'bowl-line']) {
    expect([key, await drawn(key)]).toEqual([key, expect.stringMatching(/^[^ ]+$/)])
  }
  const { props } = (await ui.find({ type: 'Client', key: 'ground' }))!
  expect([props['width'], props['height']]).toEqual([dragon.width / CELL_WIDTH + PET_MARGIN.left + PET_MARGIN.right, ROWS.box + 1])
  for (const key of ['ground', 'floor-line', 'bowl-line']) await ui.pointer({ type: 'down', x: 1, y: 0, button: 'left', in: key })
  expect(act()).toEqual(before)
  await ui.unmount()
})

test('clicks on the pet itself bring the same', async ($, on) => {
  const { clock, act } = watch($, on)
  const ui = await $.ui.mount(CELL)
  const click = async () => {
    await clock.advance(FAST)
    await ui.pointer({ type: 'down', x: 4, y: 4, button: 'left', in: 'pet' })
  }
  await click()
  expect(act()).toMatchObject({ mood: 'petted', hasBurst: true })
  for (let count = 2; count <= GRAVE_RANGE[1] && act().mood !== 'grave'; count += 1) await click()
  expect(act().mood).toBe('grave')
  await ui.unmount()
})

test('clicks that come together, with errors between them, end in one grave', async ($, on) => {
  on('tool.call', () => ({ result: 'boom', isError: true }))
  on('model.complete', () => ({ deny: 'not in this test' }))
  const { clock, run, act, moodsSince, said } = watch($, on)
  // Not all at once: the engine gives up a write that so many others come before.
  const TOGETHER = 5
  for (let count = 0; count < GRAVE_RANGE[1]; count += TOGETHER) {
    await Promise.all(Array.from({ length: TOGETHER }, () => [run('pet'), $.tool.call({ tool: 'Bash', command: 'false' })]).flat())
  }
  expect([act().mood, said()]).toEqual(['grave', undefined])
  const { id } = act()
  await clock.advance(RISE_AFTER_MS)
  await clock.advance(RISING_MS)
  expect([...new Set(moodsSince(id))]).toEqual(['risen', 'idle'])
})

// Review focus 1.
test('no work moves the grave or the pet coming out of it, nor makes it speak or pay', async ($, on) => {
  let asked = 0
  on('model.complete', () => {
    asked += 1
    return { value: { isAnswered: true, text: 'Too late.', usage: USAGE } } as const
  })
  on('tool.call', () => ({ result: 'boom', isError: true }))
  on('prompt.submit', (_, e) => ({ text: e.text }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  const { kill, run, clock, act, said } = watch($, on)
  const work = async () => {
    await $.prompt.submit(typed('quickly, this is urgent'))
    await $.turn.start({ text: 'fix the login', turnId: 'turn' })
    await $.tool.call({ tool: 'Bash', command: 'false' })
    await $.turn.complete({ answer: 'Here it is.', durationMs: 60_000, isAborted: false, turnId: 'turn', reason: 'answer' })
    await run('feed 5k')
    await run('happy')
  }
  await kill()
  const { id } = act()
  await work()
  expect([act(), said()]).toEqual([{ mood: 'grave', id }, undefined])
  await clock.advance(RISE_AFTER_MS)
  await work()
  expect([act(), said(), asked]).toEqual([{ mood: 'risen', id: id + 1 }, undefined, 0])

  // Back, it takes part again.
  await clock.advance(RISING_MS)
  expect(RISEN).toContain(said())
  await $.tool.call({ tool: 'Bash', command: 'false' })
  await clock.settle()
  expect([act().mood, asked]).toEqual(['sad', 1])
})

// Review focus 2.
for (const [name, text] of [['words', 'Login again.'], ['no words, for which a written line stands in,', undefined]] as const) {
  for (const [when, isRisen] of [['over the grave', false], ['in place of the line for having risen', true]] as const) {
    test(`${name} the model sends after the death do not come ${when}`, async ($, on) => {
      let finish = () => {}
      const thinking = new Promise<void>(resolve => (finish = resolve))
      let asked = 0
      on('model.complete', async () => {
        asked += 1
        await thinking
        return { value: text === undefined ? { isAnswered: false, reason: 'empty-reply', usage: USAGE } : { isAnswered: true, text, usage: USAGE } } as const
      })
      on('prompt.submit', (_, e) => ({ text: e.text }))
      const { kill, clock, act, said } = watch($, on)
      await $.prompt.submit(typed('fix the login'))
      await kill()
      expect(asked).toBe(1)
      if (isRisen) await clock.advance(RISE_AFTER_MS)
      finish()
      await clock.settle()
      expect([act().mood, said()]).toEqual([isRisen ? 'risen' : 'grave', undefined])
      if (!isRisen) await clock.advance(RISE_AFTER_MS)
      await clock.advance(RISING_MS)
      expect(RISEN).toContain(said())
    })
  }
}

test('its own words, which stay until clicked, go with the grave too', async ($, on) => {
  on('model.complete', () => ({ value: { isAnswered: true, text: 'Login again.', usage: USAGE } }) as const)
  on('prompt.submit', (_, e) => ({ text: e.text }))
  const { kill, clock, said } = watch($, on)
  await $.prompt.submit(typed('fix the login'))
  await clock.settle()
  expect(said()).toBe('Login again.')
  await kill()
  expect(said()).toBeUndefined()
  await clock.advance(RISE_AFTER_MS)
  await clock.advance(RISING_MS)
  expect(RISEN).toContain(said())
})

// Review focus 3.
for (const [args, moods, isSpeaking] of [
  ['sleep', ['bedtime', 'lightsOut', 'bed'], false],
  ['pets beaver', ['happy', 'idle'], true],
  ['pets dragon', ['happy', 'idle'], true],
  ['pets hide', ['idle'], false],
] as const) {
  for (const isRising of [false, true]) {
    test(`/sidelings ${args} ends ${isRising ? 'the rising' : 'the grave'} at once, and no old timer acts later`, async ($, on) => {
      const { kill, run, clock, act, said, moodsSince } = watch($, on)
      await kill()
      if (isRising) await clock.advance(RISE_AFTER_MS)
      const { id } = act()
      await run(args)
      expect(['grave', 'risen']).not.toContain(act().mood)
      expect([said() !== undefined, RISEN.includes(said() ?? '')]).toEqual([isSpeaking, false])
      // Past the times of both, and short of being bored.
      await clock.advance(RISE_AFTER_MS + RISING_MS + 4_000)
      const played = moodsSince(id)
      // Between the two it may idle for a moment.
      expect(played.slice(-moods.length)).toEqual([...moods])
      expect(played.filter(mood => mood === 'grave' || mood === 'risen')).toEqual([])
    })
  }
}

for (const [args, last] of [['sleep', 'bed'], ['pets beaver', 'idle'], ['pets hide', 'idle']] as const) {
  test(`/sidelings ${args} just as the pet is to rise leaves nothing of the grave`, async ($, on) => {
    const { kill, run, clock, act, said, moodsSince } = watch($, on)
    await kill()
    await Promise.all([clock.advance(RISE_AFTER_MS), run(args)])
    const { mood, id } = act()
    expect(['grave', 'risen']).not.toContain(mood)
    expect(RISEN).not.toContain(said())
    await clock.advance(RISE_AFTER_MS + RISING_MS + 4_000)
    expect(act().mood).toBe(last)
    expect(moodsSince(id).filter(one => one === 'grave' || one === 'risen')).toEqual([])
  })
}

for (const [args, moods] of [['sleep', ['bedtime', 'lightsOut', 'bed']], ['pets beaver', ['happy', 'idle']]] as const) {
  test(`/sidelings ${args} while the pet looks whether to rise keeps it from rising`, async ($, on) => {
    const { kill, run, clock, act, said, holdRead, moodsSince } = watch($, on)
    await kill()
    const { id } = act()
    const letGo = holdRead('settings')
    await clock.advance(RISE_AFTER_MS)
    expect(act().mood).toBe('grave')
    await run(args)
    letGo()
    await clock.settle()
    expect(act().mood).toBe(moods[0])
    expect(RISEN).not.toContain(said())
    await clock.advance(RISE_AFTER_MS + RISING_MS + 4_000)
    const played = moodsSince(id)
    expect([played.slice(-moods.length), played.includes('risen')]).toEqual([[...moods], false])
  })
}

for (const key of ['settings', 'bowl']) {
  test(`an error from before the grave, still reading the ${key}, neither moves it nor speaks nor pays`, async ($, on) => {
    let asked = 0
    on('model.complete', () => {
      asked += 1
      return { value: { isAnswered: true, text: 'Too late.', usage: USAGE } } as const
    })
    on('tool.call', () => ({ result: 'boom', isError: true }))
    const { kill, clock, act, said, holdRead } = watch($, on)
    const letGo = holdRead(key)
    const called = $.tool.call({ tool: 'Bash', command: 'false' })
    await clock.settle()
    await kill()
    const before = act()
    letGo()
    await called
    await clock.settle()
    expect([act(), said(), asked]).toEqual([before, undefined, 0])
  })
}

test('a session that starts again ends the grave', async ($, on) => {
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.register', () => ({ value: { command: 'sidelings' } }))
  on('agent.list', () => ({ value: [] }))
  const { kill, clock, act, moodsSince } = watch($, on)
  await kill()
  const { id } = act()
  await $.session.start({ cwd: '/work', surface: 'terminal', isInteractive: true })
  expect(act().mood).toBe('idle')
  await clock.advance(RISE_AFTER_MS + RISING_MS)
  expect(moodsSince(id)).toEqual(['idle'])
})

test('a creature chosen while the grave stands begins with fresh counts', async ($, on) => {
  const { kill, run, click } = watch($, on)
  await kill()
  await run('pets beaver')
  for (let count = 1; count < HURT_FROM; count += 1) expect((await click(FAST)).mood).toBe('petted')
  expect((await click(FAST)).mood).toBe('hurt')
})

for (const [where, isElsewhere] of [['here', false], ['in another session', true]] as const) {
  const choose = async ({ run, changeElsewhere }: ReturnType<typeof watch>, pet: string) => (isElsewhere ? changeElsewhere({ pet }) : void (await run(`pets ${pet}`)))

  test(`a creature chosen ${where} after a fast row with no grave begins a row of its own`, async ($, on) => {
    const watched = watch($, on)
    for (let count = 1; count < HURT_FROM; count += 1) await watched.click(FAST)
    await choose(watched, 'beaver')
    for (let count = 1; count < HURT_FROM; count += 1) expect((await watched.click(FAST)).mood).toBe('petted')
    expect((await watched.click(FAST)).mood).toBe('hurt')
  })

  test(`a creature chosen ${where} speaks no sooner for the joys of the one before`, async ($, on) => {
    const watched = watch($, on)
    const { click, clock, said } = watched
    // By chance one may begin with the most joys, so every creature leaves one short of the fewest, again and again.
    for (let turn = 0; turn < 2 * BUBBLE_RANGE[1]; turn += 1) {
      for (let count = 1; count < BUBBLE_RANGE[0]; count += 1) {
        await click(CALM)
        expect([turn, count, said()]).toEqual([turn, count, undefined])
      }
      await choose(watched, turn % 2 === 0 ? 'beaver' : 'dragon')
      // The greeting closes by itself.
      await clock.advance(10_000)
    }
  })
}

for (const skip of [0, 1]) {
  test(`with a store that fails at read ${skip + 1} of those before the rising, the pet tries again`, async ($, on) => {
    const { kill, clock, act, said, failRead } = watch($, on)
    await kill()
    failRead('settings', skip)
    await clock.advance(RISE_AFTER_MS)
    expect(act().mood).toBe('grave')
    await clock.advance(RISE_AFTER_MS)
    expect(act().mood).toBe('risen')
    await clock.advance(RISING_MS)
    expect(act().mood).toBe('idle')
    expect(RISEN).toContain(said())
  })
}

test('another creature chosen as the pet comes out greets, and tells nothing of a grave', async ($, on) => {
  const { kill, run, clock, act, said, holdMood } = watch($, on)
  await kill()
  const letGo = holdMood('risen')
  await clock.advance(RISE_AFTER_MS)
  // It has such lines of its own.
  expect(ghost.lines.en.risen).toHaveLength(2)
  await run('pets ghost')
  letGo()
  await clock.settle()
  expect(act().mood).toBe('happy')
  expect(linesFor(ghost, 'en', 'hello')).toContain(said())
})

test('a creature chosen in another session while the grave stands here does not rise from it', async ($, on) => {
  const { kill, clock, act, said, changeElsewhere, moodsSince } = watch($, on)
  await kill()
  const { id } = act()
  changeElsewhere({ pet: 'ghost' })
  await clock.advance(RISE_AFTER_MS)
  expect([moodsSince(id), said()]).toEqual([['idle'], undefined])
  await clock.advance(RISE_AFTER_MS + RISING_MS)
  expect([moodsSince(id), said()]).toEqual([['idle'], undefined])
})

test('a creature chosen in another session as one rises here is as ever, and tells of no death', async ($, on) => {
  const { kill, clock, act, said, changeElsewhere, holdMood } = watch($, on)
  await kill()
  const letGo = holdMood('risen')
  await clock.advance(RISE_AFTER_MS)
  changeElsewhere({ pet: 'ghost' })
  letGo()
  await clock.settle()
  expect([act().mood, said()]).toEqual(['idle', undefined])
})

test('a mood from before the grave that is written late is not drawn over it', async ($, on) => {
  on('tool.call', () => ({ result: 'boom', isError: true }))
  on('model.complete', () => ({ deny: 'not in this test' }))
  const { kill, clock, act, holdMood } = watch($, on)
  const letGo = holdMood('sad')
  const called = $.tool.call({ tool: 'Bash', command: 'false' })
  await clock.settle()
  await kill()
  const before = act()
  letGo()
  await called
  await clock.settle()
  expect([before.mood, act()]).toEqual(['grave', before])
})

// Review focus 4.
test('a hungry pet that is back tells of that, and not of its empty bowl', async ($, on) => {
  const { kill, clock, said, run } = watch($, on, { bowl: { tokens: 0, days: {} } })
  // It greets first, so begging would be next.
  await run('pets dragon')
  await kill()
  await clock.advance(RISE_AFTER_MS)
  await clock.advance(RISING_MS)
  expect(RISEN).toContain(said())
})

for (const [change, mood] of [[{ isAsleep: true }, 'bed'], [{ isHidden: true }, 'idle']] as const) {
  test(`with ${Object.keys(change).join()} from another session the pet does not rise but is as it is there`, async ($, on) => {
    const { kill, clock, act, said, changeElsewhere, moodsSince } = watch($, on)
    await kill()
    const { id } = act()
    changeElsewhere(change)
    await clock.advance(RISE_AFTER_MS)
    expect([moodsSince(id), said()]).toEqual([[mood], undefined])
    await clock.advance(RISING_MS)
    expect(moodsSince(id)).toEqual([mood])
  })
}

test('put to bed here as well as in another session, the grave is gone at once', async ($, on) => {
  const { kill, run, act, changeElsewhere } = watch($, on)
  await kill()
  changeElsewhere({ isAsleep: true })
  await run('sleep')
  expect(act().mood).toBe('bed')
})

test('a click in bed wakes the pet and does not count', async ($, on) => {
  const { click, run, clock, act, said } = watch($, on)
  await run('sleep')
  await clock.advance(CALM)
  expect((await click(FAST)).mood).toBe('happy')
  expect(linesFor(dragon, 'en', 'hello')).toContain(said())
  for (let count = 1; count < HURT_FROM; count += 1) expect((await click(FAST)).mood).toBe('petted')
  expect((await click(FAST)).mood).toBe('hurt')
  expect(act().mood).toBe('hurt')
})

test('the four moods can be looked at by hand, and the grave is left as after clicks', async ($, on) => {
  const { run, clock, act, said } = watch($, on)
  await run('petted')
  expect(act()).toMatchObject({ mood: 'petted', hasBurst: true })
  await run('hurt')
  expect(act().mood).toBe('hurt')
  await run('grave')
  expect(act().mood).toBe('grave')
  await clock.advance(RISE_AFTER_MS)
  expect([act().mood, said()]).toEqual(['risen', undefined])
  await clock.advance(RISING_MS)
  expect([act().mood, RISEN.includes(said() ?? '')]).toEqual(['idle', true])
  // It closes the bubble of the one before.
  await run('risen')
  await clock.advance(RISING_MS - 1)
  expect([act().mood, said()]).toEqual(['risen', undefined])
  await clock.advance(1)
  expect([act().mood, RISEN.includes(said() ?? '')]).toEqual(['idle', true])
})

for (const [change, last] of [[{ pet: 'ghost' }, 'idle'], [{ isAsleep: true }, 'bed'], [{ isHidden: true }, 'idle']] as const) {
  test(`with ${Object.entries(change).join()} from another session in the middle of the rising no line is said`, async ($, on) => {
    const { run, clock, act, said, changeElsewhere } = watch($, on)
    await run('risen')
    await clock.advance(RISING_MS / 2)
    changeElsewhere(change)
    await clock.advance(RISING_MS / 2)
    expect([act().mood, said()]).toEqual([last, undefined])
    await clock.advance(RISING_MS)
    expect([act().mood, said()]).toEqual([last, undefined])
  })
}

test('what happens in the very moment the pet is back neither swallows its line nor comes before it', async ($, on) => {
  on('tool.call', () => ({ result: 'boom', isError: true }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  on('model.complete', () => ({ value: { isAnswered: true, text: 'Login again.', usage: USAGE } }) as const)
  const { run, clock, act, said, holdRead } = watch($, on)
  await run('risen')
  // The line is still looking for its words.
  const letGo = holdRead('said/dragon')
  await clock.advance(RISING_MS)
  await run('pet')
  await $.tool.call({ tool: 'Bash', command: 'false' })
  await $.turn.complete({ answer: 'Here it is.', durationMs: 1_000, isAborted: false, turnId: 'turn', reason: 'answer' })
  expect([act().mood, said()]).toEqual(['idle', undefined])
  letGo()
  await clock.settle()
  expect(RISEN).toContain(said())
  expect((await (async () => (await run('pet'), act().mood))())).toBe('petted')
  expect(RISEN).toContain(said())
})

for (const mood of ['hurt', 'risen'] as const) {
  for (const skip of [0, 1, 2, 3]) {
    test(`with a store that fails at read ${skip + 1} of the settings as ${mood} ends, the pet idles a little later`, async ($, on) => {
      const { run, clock, act, failRead } = watch($, on)
      await run(mood)
      failRead('settings', skip)
      await clock.advance(lengthOf(dragon.animations[mood]))
      await clock.advance(2_000)
      expect(act().mood).toBe('idle')
    })
  }
}

test('with a store that fails as the pet is back it is in no grave', async ($, on) => {
  const { run, clock, act, click, failRead } = watch($, on)
  await run('risen')
  failRead('said/dragon')
  await clock.advance(RISING_MS)
  expect([act().mood, (await click(CALM)).mood]).toEqual(['idle', 'petted'])
})
