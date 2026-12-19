import { expect, mock } from 'claude-code/testing'

import { BUBBLE_RANGE, FAST_MS, HURT_FROM, HURT_MS } from '../src/click-rules'
import dragon from '../src/creatures/catalog/dragon'
import { burstMsOf } from '../src/creatures/model/burst-scene'
import { SCENES } from '../src/creatures/model/scene'
import { linesFor } from '../src/pet/line'
import { BREATH_MS, PATIENCE_MS } from '../src/pet/speech'
import type { Act, Bubble, Mood, SpokenBubble } from '../types'
import { textOfBubble } from './bubble-words'
import { test } from './kit'

const CELL = {
  plugin: 'sidelings',
  component: 'BesidePrompt',
  surface: 'terminal',
  props: { maxColumns: 40, floatRows: 8, floatColumns: 40, isWorking: false, view: {} },
} as const

/** What the host tells of the window. */
type Focus = 'focused' | 'blurred' | 'unknown'

type Test = Parameters<Extract<Parameters<typeof test>[1], (...args: never[]) => unknown>>

const USAGE = { input_tokens: 700, output_tokens: 20, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 }
const WRITTEN_MS = 8_000
const HOUR = 60 * 60_000
/** A gap after which a click is the first of its row, hurt or not. */
const CALM = FAST_MS + HURT_MS
const BURST = burstMsOf(dragon.animations.petted)
const SCENE_MS = dragon.animations.special.reduce((sum, { ms }) => sum + ms, 0)
const OWN = 'My hoard is larger.'
const OF_SCENES = SCENES.flatMap(scene => linesFor(dragon, 'en', scene))
/** Without what it says of the scenes that the clock plays while a test lets time pass. */
const butOfScenes = (texts: readonly string[]) => texts.filter(text => !OF_SCENES.includes(text))

/** The pet in the panel of VS Code, with its buttons. */
const BAND = {
  plugin: 'sidelings',
  component: 'AbovePrompt',
  surface: 'vscode',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 20, bodyColumns: 80, scroll: { offset: 0, bodyRows: 20 }, view: {} },
} as const

/** A dragon that is out, with what opens over it, the store, and a model that answers `reply`, or nothing of use, once `thinking` is over. */
function start([$, on]: Test, { tokens = 1_000_000, isAsleep = false, focus = ['focused'] as Array<Focus | undefined>, reply = (): string | undefined => OWN, thinking = () => Promise.resolve() } = {}) {
  const clock = mock.clock(on, { now: 1_000_000 })
  const entries = new Map<string, { value: unknown; version: number }>(
    Object.entries({ settings: { pet: 'dragon', isAsleep }, pets: { dragon: 1, beaver: 2 }, bowl: { tokens, days: {} } }).map(([key, value]) => [key, { value, version: 1 }]),
  )
  let held: { key: string; until: Promise<void> } | undefined
  on('store.get', async (_, e) => {
    if (held?.key === e.key) await held.until
    return entries.get(e.key) ?? { value: undefined, version: 0 }
  })
  on('store.set', (_, e) => {
    const version = entries.get(e.key)?.version ?? 0
    if (e.ifVersion !== undefined && e.ifVersion !== version) return { value: { isSet: false, version } }
    entries.set(e.key, { value: e.value, version: version + 1 })
    return { value: { isSet: true, version: version + 1 } }
  })
  const opened: string[] = []
  let bubble: Bubble | null = null
  let act: Act = { mood: 'idle', id: 0 }
  /** What a test put in the state, until something else is written there. */
  let left: SpokenBubble | undefined
  let leftAct: Act | undefined
  /** What was open while the pet was hurt, in its grave or on its way out of it. */
  const overlaps: string[] = []
  const look = () => {
    if (bubble !== null && ['hurt', 'grave', 'risen'].includes(act.mood)) overlaps.push(`${act.mood}: ${bubble.text}`)
  }
  let heldMood: { mood: Mood; until: Promise<void> } | undefined
  on('state.get', { plugin: 'engine', key: 'focus' }, () => ({ value: { value: focus.length > 1 ? focus.shift() : focus[0], version: 1 } }))
  on('state.get', async (_, e, next) => {
    const read = await next(e)
    if (e.key === 'act' && leftAct !== undefined && read.value !== undefined) return { value: { ...read.value, value: leftAct } }
    return e.key === 'bubble' && left !== undefined && read.value !== undefined ? { value: { ...read.value, value: left } } : read
  })
  on('state.set', async (_, e, next) => {
    if (e.key === 'act' && heldMood?.mood === (e.value as Act).mood) {
      const { until } = heldMood
      heldMood = undefined
      await until
    }
    const written = await next(e)
    // Something else was written in between, so it is tried again.
    if (written.value?.isSet === false) return written
    if (e.key === 'act') {
      act = e.value as Act
      leftAct = undefined
      look()
    }
    if (e.key !== 'bubble') return written
    left = undefined
    const now = e.value as Bubble | null
    if (now !== null && now.text !== bubble?.text) opened.push(now.text)
    bubble = now
    look()
    return written
  })
  const questions: string[] = []
  on('model.complete', async (_, e) => {
    questions.push(`${e.system}\n${e.prompt}`)
    await thinking()
    const text = reply()
    return { value: text === undefined ? { isAnswered: false, reason: 'empty-reply', usage: USAGE } : { isAnswered: true, text, usage: USAGE } } as const
  })
  on('prompt.submit', (_, e) => ({ text: e.text }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.register', () => ({ value: { command: 'sidelings' } }))
  on('agent.list', () => ({ value: [] }))
  on('ui.open', () => ({ value: { isPlaced: false, reason: 'no room' } }) as const)
  on('tool.call', () => ({ result: 'boom', isError: true }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  const run = (args: string) => $.command.run({ command: 'sidelings', args, origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } })
  return {
    clock,
    run,
    opened,
    said: () => bubble?.text,
    overlaps,
    /** What the next looks at the focus find, one after the other, and all after them the last. */
    setFocus: (...next: Focus[]) => void (focus = next),
    /** Has the next time the mood is written wait until it is let go. */
    holdMood: (mood: Mood) => {
      const { thinking, finish } = gate()
      heldMood = { mood, until: thinking() }
      return finish
    },
    /** Leaves a bubble in the state as the code before a reload had opened it, so long ago, of which no timer knows. */
    leaveOver: (ago: number, stays: boolean) => {
      left = { text: 'From before.', id: clock.now() - ago, stays, pet: 'dragon' }
      bubble = left
    },
    /** The same of what the pet does. */
    leaveDoing: (mood: Mood) => {
      leftAct = { mood, id: 7 }
      act = leftAct
    },
    /** What is in the bubble on the screen. */
    shown: async () => {
      const ui = await $.ui.mount(CELL)
      const words = textOfBubble(await ui.find({ key: 'bubble' }))
      await ui.unmount()
      return words
    },
    /** Has reads of the key answer only once they are let go. */
    holdStore: (key: string) => {
      const { thinking, finish } = gate()
      held = { key, until: thinking() }
      return () => {
        held = undefined
        finish()
      }
    },
    startSession: () => $.session.start({ cwd: '/work', surface: 'terminal', isInteractive: true }),
    act: () => act,
    asked: () => questions.length,
    /** What the model was asked as nothing happened. */
    musings: () => questions.filter(question => question.includes('Nothing happens')),
    greet: () => run('pets dragon'),
    submit: (kind: 'composer' | 'scheduled-trigger' = 'composer') => $.prompt.submit({ text: 'fix the login', wait: false, origin: { kind } }),
    fail: () => $.tool.call({ tool: 'Bash', command: 'false' }),
    endTurn: () => $.turn.complete({ answer: 'Here it is.', durationMs: 1_000, isAborted: false, turnId: 'turn', reason: 'answer' }),
    /** A turn ends that gives nothing to speak of, after which the pet idles anew. */
    stopTurn: () => $.turn.complete({ answer: '', durationMs: 1_000, isAborted: true, turnId: 'turn', reason: 'aborted' }),
    click: async (gap: number) => {
      await clock.advance(gap)
      await run('pet')
    },
    /** Closes whatever is open. */
    hush: async () => {
      const ui = await $.ui.mount(CELL)
      if (await ui.find({ key: 'bubble' })) await ui.pointer({ type: 'down', x: 3, y: 1, button: 'left', in: 'bubble' })
      await ui.unmount()
    },
    /** The window has the focus again after a while. */
    comeBack: async () => {
      const ui = await $.ui.mount(CELL)
      await ui.setWindowFocused(false)
      await ui.advance(30_000)
      await ui.setWindowFocused(true)
      await ui.advance(40)
      await ui.unmount()
    },
    /** Closes the bubble as a person does. */
    close: async () => {
      const ui = await $.ui.mount(CELL)
      await ui.pointer({ type: 'down', x: 3, y: 1, button: 'left', in: 'bubble' })
      await ui.unmount()
    },
    press: async (key: string) => {
      const ui = await $.ui.mount(BAND)
      await ui.press({ key })
      await ui.unmount()
    },
    bowl: () => (entries.get('bowl')?.value as { tokens: number }).tokens,
    /** What counts as said for an occasion or a topic. */
    countOf: (name: string) => ((entries.get('said/dragon')?.value as { rounds?: Record<string, string[]> } | undefined)?.rounds?.[`en/${name}`] ?? []).length,
  }
}

/** Something the model waits for. */
function gate() {
  let finish = () => {}
  const until = new Promise<void>(resolve => (finish = resolve))
  return { thinking: () => until, finish: () => finish() }
}

test('its own words wait until the open bubble closes by itself, and a breath more', async (...args) => {
  const { clock, greet, submit, said } = start(args)
  await greet()
  const greeting = said()
  await clock.advance(2_000)
  await submit()
  await clock.settle()
  expect([greeting !== OWN, said()]).toEqual([true, greeting])
  await clock.advance(WRITTEN_MS - 2_000)
  expect(said()).toBeUndefined()
  await clock.advance(BREATH_MS - 1)
  expect(said()).toBeUndefined()
  await clock.advance(1)
  expect(said()).toBe(OWN)
  // They stay, and come once.
  await clock.advance(HOUR)
  expect(said()).toBe(OWN)
})

test('its own words wait for a click that closes the open bubble, too', async (...args) => {
  const { clock, greet, submit, said, close, opened } = start(args)
  await greet()
  await submit()
  await clock.settle()
  await close()
  expect(said()).toBeUndefined()
  await clock.advance(BREATH_MS)
  expect(said()).toBe(OWN)
  await close()
  await clock.advance(HOUR)
  expect(opened.filter(text => text === OWN)).toHaveLength(1)
})

test('its own words are let go once they are too old', async (...args) => {
  const { clock, greet, submit, said, asked } = start(args)
  await greet()
  await submit()
  await clock.settle()
  // Greeted again and again, there is always a bubble.
  for (let waited = 0; waited <= PATIENCE_MS; waited += WRITTEN_MS / 2) {
    await clock.advance(WRITTEN_MS / 2)
    await greet()
  }
  await clock.advance(WRITTEN_MS + BREATH_MS)
  expect([said(), asked()]).toEqual([undefined, 1])
})

for (const args of ['sleep', 'pets hide', 'pets beaver']) {
  test(`its own words that wait are not said after /sidelings ${args}`, async (...all) => {
    const { clock, greet, submit, run, opened } = start(all)
    await greet()
    await submit()
    await clock.settle()
    await run(args)
    await clock.advance(BREATH_MS)
    await greet()
    await run('wake')
    await clock.advance(PATIENCE_MS)
    expect(opened).not.toContain(OWN)
  })
}

test('an error and the end of a turn at once give one bubble, and one line that counts as said', async (...args) => {
  const { fail, endTurn, clock, opened, countOf } = start(args, { tokens: 0 })
  await Promise.all([fail(), endTurn()])
  await clock.settle()
  expect(opened).toHaveLength(1)
  expect(countOf('error') + countOf('done')).toBe(1)
})

test('a written line that finds a bubble open is neither said nor counted', async (...args) => {
  const { clock, run, greet, fail, said, opened, asked, countOf } = start(args, { reply: () => undefined })
  await greet()
  const greeting = said()
  await fail()
  await clock.settle()
  expect([said(), opened.length, asked(), countOf('error')]).toEqual([greeting, 1, 1, 0])
  // The pause after a thought, short of being bored.
  await clock.advance(59_000)
  await run('happy')
  await clock.advance(59_000)
  await fail()
  await clock.settle()
  expect([butOfScenes(opened).length, countOf('error')]).toEqual([2, 1])
})

test('a click drawn for a bubble while one is open is joy, and the bubble comes at the next one after it', async (...args) => {
  const { clock, greet, click, act, said } = start(args)
  // What the clicks before have brought must not count.
  await greet()
  const greeting = said()
  for (let count = 0; count < BUBBLE_RANGE[1]; count += 1) {
    await click(FAST_MS + 1)
    expect([act().mood, said()]).toEqual(['petted', greeting])
  }
  await clock.advance(WRITTEN_MS)
  expect(said()).toBeUndefined()
  await click(CALM)
  expect(linesFor(dragon, 'en', 'pet')).toContain(said())
})

test('words that the model says again are not said again', async (...args) => {
  const { clock, fail, hush, said, close, opened } = start(args)
  await fail()
  await clock.settle()
  expect(said()).toBe(OWN)
  await close()
  // However much it chatters out of boredom meanwhile, it remembers.
  await clock.advance(HOUR)
  await hush()
  await fail()
  await clock.settle()
  expect(linesFor(dragon, 'en', 'error')).toContain(said())
  expect(opened.filter(text => text === OWN)).toHaveLength(1)
})

// Confetti.
test('words that come in the middle of a burst wait until it is over', async (...args) => {
  const { thinking, finish } = gate()
  const { clock, submit, click, act, said } = start(args, { thinking })
  await submit()
  await click(CALM)
  expect(act()).toMatchObject({ mood: 'petted', hasBurst: true })
  await clock.advance(BURST / 2)
  finish()
  await clock.settle()
  expect(said()).toBeUndefined()
  await clock.advance(BURST / 2 + BREATH_MS - 1)
  expect([act().mood, said()]).toEqual(['idle', undefined])
  await clock.advance(1)
  expect(said()).toBe(OWN)
})

test('words wait for the last of a row of clicks', async (...args) => {
  const { clock, submit, click, said, opened } = start(args)
  // Fewer than any that bring a bubble; slow enough for a burst to end in between.
  await click(CALM)
  await submit()
  await clock.settle()
  for (let count = 2; count < BUBBLE_RANGE[0]; count += 1) {
    await click(BURST + BREATH_MS / 2)
    expect(said()).toBeUndefined()
  }
  await clock.advance(BURST + BREATH_MS - 1)
  expect(opened).toEqual([])
  await clock.advance(1)
  expect(said()).toBe(OWN)
})

test('words that clicks kept back for too long are let go', async (...args) => {
  const { clock, submit, click, opened } = start(args)
  await click(CALM)
  await submit()
  await clock.settle()
  for (let waited = 0; waited <= PATIENCE_MS; waited += BURST) await click(BURST)
  await clock.advance(WRITTEN_MS + BURST + BREATH_MS)
  expect(opened).not.toContain(OWN)
})

test('an error in the middle of a burst opens nothing, and counts as nothing said', async (...args) => {
  const { clock, click, fail, opened, countOf } = start(args, { tokens: 0 })
  await click(CALM)
  await clock.advance(BURST / 2)
  await fail()
  await clock.advance(BURST)
  expect([opened, countOf('error')]).toEqual([[], 0])
  await fail()
  expect([opened.length, countOf('error')]).toEqual([1, 1])
})

// Hurt.
/** A gap that goes on with a row, well within what is fast. */
const FAST = Math.floor(FAST_MS / 5)
const beat = async (click: (gap: number) => Promise<void>, times: number) => {
  for (let count = 0; count < times; count += 1) await click(FAST)
}

test('a pet that gets hurt loses an open bubble', async (...args) => {
  const { greet, click, act, said } = start(args)
  await greet()
  const greeting = said()
  await beat(click, HURT_FROM - 1)
  expect([act().mood, greeting !== undefined, said()]).toEqual(['petted', true, greeting])
  await beat(click, 1)
  expect([act().mood, said()]).toEqual(['hurt', undefined])
})

test('words that stayed go with the first hurt too, do not come back, and the pause counts from then', async (...args) => {
  const { clock, submit, fail, click, act, said, opened, asked } = start(args)
  await submit()
  await clock.settle()
  expect(said()).toBe(OWN)
  await clock.advance(HOUR)
  await beat(click, HURT_FROM)
  expect([act().mood, said()]).toEqual(['hurt', undefined])
  await clock.advance(HURT_MS + BREATH_MS + 50_000)
  await fail()
  await clock.settle()
  expect([opened.filter(text => text === OWN).length, said(), asked()]).toEqual([1, undefined, 1])
})

for (const [name, tokens] of [['hungry', 0], ['fed', 1_000_000]] as const) {
  test(`an error in the middle of being hurt opens nothing over a ${name} pet`, async (...args) => {
    const { clock, fail, click, said, countOf } = start(args, { tokens, reply: () => undefined })
    await beat(click, HURT_FROM)
    await clock.advance(HURT_MS / 2)
    await fail()
    await clock.settle()
    expect([said(), countOf('error')]).toEqual([undefined, 0])
    await clock.advance(HURT_MS / 2)
    expect(said()).toBeUndefined()
  })
}

test('words that come while the pet is hurt are said after it', async (...args) => {
  const { thinking, finish } = gate()
  const { clock, submit, click, act, said } = start(args, { thinking })
  await submit()
  await beat(click, HURT_FROM)
  finish()
  await clock.settle()
  expect([act().mood, said()]).toEqual(['hurt', undefined])
  // Hit once more, it is hurt for longer.
  await beat(click, 1)
  await clock.advance(HURT_MS + BREATH_MS - 1)
  expect([act().mood, said()]).toEqual(['idle', undefined])
  await clock.advance(1)
  expect(said()).toBe(OWN)
})

// Nothing happens.
/** Past being bored, after whatever was played before, and short of the nap. */
const BORED = 80_000
/** By chance it may keep quiet or say a written line; that it does so this many times in a row does not happen. */
const MANY = 60

test('a bored pet speaks its own words now and then, with no word of the work in the question', async (...args) => {
  let reply = OWN
  const { clock, run, submit, close, said, musings } = start(args, { reply: () => reply })
  await submit()
  await clock.settle()
  await close()
  await clock.advance(HOUR)
  reply = 'Our cave echoes. We are never alone.'
  for (let count = 0; count < MANY && musings().length === 0; count += 1) {
    await run('happy')
    await clock.advance(BORED)
  }
  expect(musings()).toHaveLength(1)
  expect(musings()[0]).not.toContain('fix the login')
  expect(said()).toBe(reply)
})

test('out of boredom the model is told only of lines said while nothing happened, and repeats none of the others', async (...args) => {
  const aboutWork = 'Your login.ts again?'
  let reply = aboutWork
  const { clock, run, submit, close, said, opened, musings } = start(args, { reply: () => reply })
  const muse = async (times: number) => {
    for (let count = 0; count < MANY && musings().length < times; count += 1) {
      await run('happy')
      await clock.advance(BORED)
    }
  }
  await submit()
  await clock.settle()
  expect(said()).toBe(aboutWork)
  await close()
  await clock.advance(HOUR)
  reply = `${aboutWork}\nOur cave echoes.\nWe are never alone.\n1`
  await muse(1)
  // Not again, as far back as it remembers.
  expect([butOfScenes(opened).slice(-6, -1).includes(said()!), musings()[0]?.includes('login.ts')]).toEqual([false, false])
  await close()
  await clock.advance(HOUR)
  await muse(2)
  // By chance it has said some written lines since.
  expect([musings()[1]?.includes(`- ${butOfScenes(opened).at(-2)}`), musings()[1]?.includes('login.ts')]).toEqual([true, false])
})

test('what it says in its own words out of boredom stays, and nothing more is paid for', async (...args) => {
  const { clock, run, said, musings, asked } = start(args)
  for (let count = 0; count < MANY && musings().length === 0; count += 1) {
    await run('happy')
    await clock.advance(BORED)
  }
  expect(said()).toBe(OWN)
  await clock.advance(HOUR)
  expect([said(), asked()]).toEqual([OWN, 1])
})

test('silence of the model is no answer to a bored pet', async (...args) => {
  const { clock, run, opened, musings } = start(args, { reply: () => '-' })
  for (let count = 0; count < MANY && musings().length === 0; count += 1) {
    await run('happy')
    await clock.advance(BORED)
  }
  expect([musings().length, linesFor(dragon, 'en', 'roast').includes(opened.at(-1) ?? '')]).toEqual([1, true])
})

test('with the person away it pays for one such remark, whatever goes on by itself', async (...args) => {
  const { clock, run, submit, stopTurn, musings } = start(args, { reply: () => undefined })
  const beAway = async (times: number, remarks: number) => {
    for (let count = 0; count < times && musings().length < remarks; count += 1) {
      if (count === 0) await submit('scheduled-trigger')
      await stopTurn()
      await clock.advance(BORED)
    }
  }
  await beAway(MANY, 1)
  await beAway(MANY / 4, 2)
  expect(musings()).toHaveLength(1)
  await run('happy')
  await beAway(MANY, 2)
  expect(musings()).toHaveLength(2)
})

for (const focus of ['blurred', 'unknown', undefined] as const) {
  test(`with the focus of the window ${focus ?? 'not told'} a bored pet asks no model and says a written line`, async (...args) => {
    const { clock, run, asked, opened } = start(args, { focus: [focus] })
    for (let count = 0; count < MANY / 2; count += 1) {
      await run('happy')
      await clock.advance(BORED)
    }
    expect([asked(), opened.some(text => linesFor(dragon, 'en', 'roast').includes(text))]).toEqual([0, true])
  })
}

test('a focus lost between the boredom and the question costs nothing, and leaves the next remark free', async (...args) => {
  const { clock, run, asked, opened, musings, setFocus, bowl } = start(args)
  for (let count = 0; count < MANY; count += 1) {
    setFocus('focused', 'blurred')
    await run('happy')
    await clock.advance(BORED)
  }
  expect([asked(), bowl(), opened.some(text => linesFor(dragon, 'en', 'roast').includes(text))]).toEqual([0, 1_000_000, true])
  setFocus('focused')
  for (let count = 0; count < MANY && musings().length === 0; count += 1) {
    await run('happy')
    await clock.advance(BORED)
  }
  expect(musings()).toHaveLength(1)
})

for (const [name, awayMs, isSaid] of [['comes back soon', 10_000, true], ['stays away', PATIENCE_MS + BREATH_MS, false]] as const) {
  test(`what a bored pet thought of waits for the focus, and is ${isSaid ? 'said' : 'let go'} where it ${name}`, async (...args) => {
    const { thinking, finish } = gate()
    const { clock, run, musings, opened, setFocus } = start(args, { thinking })
    for (let count = 0; count < MANY && musings().length === 0; count += 1) {
      await run('happy')
      await clock.advance(BORED)
    }
    setFocus('blurred')
    finish()
    await clock.advance(awayMs)
    expect(opened).not.toContain(OWN)
    setFocus('focused')
    await clock.advance(BREATH_MS)
    expect(opened.includes(OWN)).toBe(isSaid)
  })
}

for (const [name, tokens, args] of [['hungry', 0, undefined], ['in bed', 1_000_000, 'sleep'], ['hidden', 1_000_000, 'pets hide']] as const) {
  test(`a bored pet that is ${name} asks no model`, async (...all) => {
    const { clock, run, asked, opened } = start(all, { tokens })
    for (let count = 0; count < MANY / 2; count += 1) {
      await run('happy')
      if (args !== undefined) await run(args)
      await clock.advance(BORED)
    }
    expect([asked(), butOfScenes(opened).length > 0]).toEqual([0, args === undefined])
  })
}

// A reload of the code, which the state outlives and the timers do not.
test('a bubble whose timer was lost goes as the session starts, and the pet speaks again', async (...args) => {
  const { clock, leaveOver, startSession, submit, said } = start(args)
  leaveOver(WRITTEN_MS + 1, false)
  await startSession()
  expect(linesFor(dragon, 'en', 'hello')).toContain(said())
  await submit()
  await clock.advance(WRITTEN_MS + BREATH_MS)
  expect(said()).toBe(OWN)
})

test('a bubble whose timer was lost goes from the screen when its time is over, with no session starting', async (...args) => {
  const { clock, leaveOver, shown, said } = start(args)
  leaveOver(WRITTEN_MS / 2, false)
  expect(await shown()).toBe('From before.')
  await clock.advance(WRITTEN_MS / 2 - 1)
  expect(said()).toBe('From before.')
  await clock.advance(1)
  expect([said(), await shown()]).toEqual([undefined, undefined])
  leaveOver(HOUR, false)
  expect(await shown()).toBeUndefined()
})

for (const mood of ['grave', 'hurt', 'petted'] as const) {
  test(`what was ${mood} as its timer was lost is over once it is drawn`, async (...args) => {
    const { clock, leaveDoing, shown, act } = start(args)
    leaveDoing(mood)
    await shown()
    await shown()
    await clock.advance(1)
    expect(act()).toEqual({ mood: 'idle', id: 8 })
  })
}

/** Draws the pet while its bowl is read for longer than it takes a timer to end. */
async function drawSlowly({ clock, holdStore, shown }: ReturnType<typeof start>, ms: number): Promise<void> {
  const letGo = holdStore('bowl')
  const drawn = shown()
  await clock.settle()
  await clock.advance(ms)
  letGo()
  await drawn
  await clock.settle()
}

for (const mood of ['grave', 'hurt', 'risen'] as const) {
  test(`what a reload left ${mood} is over too where its time ends in the middle of a drawing`, async (...args) => {
    const pet = start(args)
    pet.leaveDoing(mood)
    await drawSlowly(pet, 5)
    await pet.clock.advance(2_000)
    expect(pet.act().mood).toBe('idle')
    await pet.greet()
    expect(pet.said()).toBeDefined()
  })
}

for (const isLost of [false, true]) {
  test(`a bubble ${isLost ? 'that a reload left ' : ''}whose time ends in the middle of a drawing closes after it`, async (...args) => {
    const pet = start(args)
    if (isLost) pet.leaveOver(WRITTEN_MS - 3, false)
    else {
      await pet.greet()
      await pet.clock.advance(WRITTEN_MS - 3)
    }
    expect(pet.said()).toBeDefined()
    await drawSlowly(pet, 5)
    await pet.clock.advance(2_000)
    expect(pet.said()).toBeUndefined()
  })
}

test('after a reload Claude may be at work, so the pet is not bored until a turn has ended', async (...args) => {
  const { clock, leaveDoing, shown, fail, stopTurn, act, musings } = start(args)
  leaveDoing('hurt')
  await shown()
  for (let count = 0; count < MANY / 2; count += 1) {
    await fail()
    await clock.advance(BORED)
    expect(act().mood).toBe('idle')
  }
  expect(musings()).toHaveLength(0)
  await stopTurn()
  await clock.advance(BORED)
  expect(act().mood).toBe('bored')
})

test('a click while the line about a scene is on its way keeps it from opening over the confetti', async (...args) => {
  const { clock, run, click, act, opened, holdStore, countOf } = start(args)
  await run('special')
  const letGo = holdStore('said/dragon')
  await clock.advance(SCENE_MS)
  expect([act().mood, opened]).toEqual(['idle', []])
  await click(1)
  expect(act()).toMatchObject({ mood: 'petted', hasBurst: true })
  letGo()
  await clock.settle()
  expect([opened, countOf('special')]).toEqual([[], 0])
})

test('what has just begun is not taken for what a reload left', async (...args) => {
  const { clock, leaveDoing, shown, click, act } = start(args)
  leaveDoing('grave')
  await shown()
  await click(0)
  await clock.advance(1)
  expect(act().mood).toBe('petted')
})

test('a pet left in bed by a reload stays there', async (...args) => {
  const { clock, leaveDoing, shown, act } = start(args, { isAsleep: true })
  leaveDoing('bed')
  await shown()
  await clock.advance(HOUR)
  expect(act().mood).toBe('bed')
})

/** Every way the pet comes to say something. */
const WAYS_TO_SPEAK: Array<[string, (pet: ReturnType<typeof start>) => Promise<unknown>]> = [
  ['a prompt', ({ submit }) => submit()],
  ['an error', ({ fail }) => fail()],
  ['the end of a turn', ({ endTurn }) => endTurn()],
  ['the start of a session', ({ startSession }) => startSession()],
  ['a greeting', ({ greet }) => greet()],
  ['waking', ({ run }) => run('wake')],
  ['a click', ({ click }) => click(0)],
  ['the person being back', ({ comeBack }) => comeBack()],
  ['boredom', ({ clock }) => clock.advance(BORED)],
]
for (const mood of ['hurt', 'grave', 'risen'] as const) {
  for (const isLost of [false, true]) {
    for (const tokens of [0, 1_000_000]) {
      test(`nothing opens over a ${tokens > 0 ? 'fed' : 'hungry'} pet that is ${mood}${isLost ? ', also after a reload' : ''}, and then it speaks again`, async (...args) => {
        const pet = start(args, { tokens })
        const { clock, run, hush, leaveDoing, overlaps, greet, said, setFocus } = pet
        /** With nobody there the pet naps, and does not chatter all the while. */
        const letTimePass = async () => {
          await hush()
          setFocus('blurred')
          await clock.advance(HOUR)
          setFocus('focused')
          await hush()
        }
        for (const [name, speak] of WAYS_TO_SPEAK) {
          await letTimePass()
          if (isLost) leaveDoing(mood)
          else await run(mood)
          await speak(pet)
          await clock.settle()
          expect([name, overlaps]).toEqual([name, []])
        }
        await letTimePass()
        await greet()
        expect(said()).toBeDefined()
      })
    }
  }
}

test('a pet whose pain was drawn late says nothing until it is over', async (...args) => {
  const { clock, holdMood, run, submit, act, said, overlaps } = start(args, { tokens: 0 })
  const letGo = holdMood('hurt')
  const hurting = run('hurt')
  await clock.advance(100)
  letGo()
  await hurting
  await clock.advance(HURT_MS - 50)
  expect(act().mood).toBe('hurt')
  await submit()
  expect([said(), overlaps]).toEqual([undefined, []])
  await clock.advance(50)
  await submit()
  expect([act().mood, said() !== undefined]).toEqual(['idle', true])
})

test('own words that come over what a reload left are said once it is gone', async (...args) => {
  const { clock, leaveDoing, submit, shown, said, overlaps } = start(args)
  leaveDoing('hurt')
  await submit()
  await clock.settle()
  expect([said(), overlaps]).toEqual([undefined, []])
  await shown()
  await clock.advance(2 * BREATH_MS)
  expect([said(), overlaps]).toEqual([OWN, []])
})

test('words that stay are there after a reload too, until clicked', async (...args) => {
  const { clock, leaveOver, startSession, shown, said, close, greet } = start(args)
  leaveOver(HOUR, true)
  await startSession()
  await clock.advance(50_000)
  expect(await shown()).toBe('From before.')
  await close()
  expect(said()).toBeUndefined()
  await greet()
  expect(said()).toBeDefined()
})

test('a line drawn for a click does not open over the pain of the next one', async (...args) => {
  const { clock, greet, click, run, act, said, holdStore } = start(args)
  // After so many clicks with a bubble open the next one brings a line, whatever was drawn.
  await greet()
  for (let count = 0; count < BUBBLE_RANGE[1]; count += 1) await click(FAST_MS + 1)
  await clock.advance(WRITTEN_MS + CALM)
  expect(said()).toBeUndefined()
  // That line is still on its way as the row goes on.
  const letGo = holdStore('said/dragon')
  const clicks = [run('pet')]
  for (let count = 1; count < HURT_FROM; count += 1) {
    await clock.advance(FAST)
    clicks.push(run('pet'))
    await clock.settle()
  }
  expect(act().mood).toBe('hurt')
  letGo()
  await Promise.all(clicks)
  await clock.settle()
  expect([act().mood, said()]).toEqual(['hurt', undefined])
})

for (const pet of ['beaver', 'dragon']) {
  test(`the ${pet}, chosen while the one that is out is hurt, greets at once`, async (...args) => {
    const { click, run, said } = start(args)
    await beat(click, HURT_FROM)
    await run(`pets ${pet}`)
    expect(said()).toBeDefined()
  })
}

test('words that wait are let go in bed, however short the sleep', async (...args) => {
  const { clock, greet, submit, run, close, opened } = start(args)
  await greet()
  await submit()
  await clock.settle()
  await run('sleep')
  await run('wake')
  await close()
  await clock.advance(PATIENCE_MS)
  expect(opened).not.toContain(OWN)
})

for (const [name, act] of [
  ['a prompt', ({ submit }) => submit()],
  ['a click', ({ run }) => run('pet')],
  ['a command', ({ run }) => run('feed 1k')],
  ['a button of the panel', ({ press }) => press('stats')],
] as Array<[string, (pet: ReturnType<typeof start>) => Promise<unknown>]>) {
  test(`what a bored pet thinks of is not said after ${name}, and holds back nothing about the next prompt`, async (...args) => {
    const { thinking, finish } = gate()
    let isSlow = true
    const pet = start(args, { thinking: () => (isSlow ? thinking() : Promise.resolve()), reply: () => `Words ${pet.asked()}.` })
    const { clock, run, submit, musings, asked, said, opened } = pet
    for (let count = 0; count < MANY && musings().length === 0; count += 1) {
      await run('happy')
      await clock.advance(BORED)
    }
    isSlow = false
    const before = asked()
    await act(pet)
    if (name !== 'a prompt') {
      // The answer comes with nothing else done, as a prompt would count too.
      finish()
      await clock.advance(BURST + BREATH_MS)
      expect(opened.filter(text => text.startsWith('Words'))).toEqual([])
      await submit()
    }
    await clock.settle()
    expect([asked(), said()]).toEqual([before + 1, `Words ${before + 1}.`])
    finish()
    await clock.advance(HOUR)
    expect(opened.filter(text => text.startsWith('Words'))).toEqual([`Words ${before + 1}.`])
  })
}
