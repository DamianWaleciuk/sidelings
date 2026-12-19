import { expect, mock } from 'claude-code/testing'

import { CREATURES } from '../src/creatures/catalog'
import beaver from '../src/creatures/catalog/beaver'
import { dayOf, msOf } from '../src/day'
import rabbit from '../src/creatures/catalog/rabbit'
import { CELL_WIDTH, paint } from '../src/creatures/model/paint'
import { LANGUAGE_CODES } from '../src/language'
import { NO_USE, addUse, summarize, takeFed } from '../src/profile/use'
import { columnsOf } from '../src/text-width'
import { PANE_ROWS } from '../src/ui/styles/panes'
import { profileOf, tellProfile } from '../src/ui/panes/profile'
import { wordsIn } from '../src/words'
import type { Grid } from '../src/creatures/model/creature'
import type { DayOfUse, DaysOfUse } from '../src/profile/use'
import { placeAll } from './layout'
import type { Placed } from './layout'
import { test } from './kit'

// Dates are built from local parts, so these hold in any time zone.
const at = (year: number, month: number, day: number, hour = 12, minute = 0) => new Date(year, month - 1, day, hour, minute).getTime()
const use = (more: Partial<DayOfUse>): DayOfUse => ({ ...NO_USE, ...more })

test('a day is local and msOf is its midnight', () => {
  expect(dayOf(at(2026, 1, 31, 23, 59))).toBe('2026-01-31')
  expect(msOf('2026-01-31')).toBe(new Date(2026, 0, 31).getTime())
})

test('a week begins on Monday', () => {
  const days: DaysOfUse = { '2026-12-13': use({ messages: 1 }), '2026-12-14': use({ messages: 2 }) }
  const { week, month } = summarize(days, at(2026, 12, 17))
  expect([week.messages, month.messages]).toEqual([2, 3])
})

test('in January last month is December', () => {
  const days: DaysOfUse = {
    '2026-12-28': use({ messages: 1 }),
    '2025-12-31': use({ messages: 10 }),
    '2027-01-01': use({ messages: 100 }),
  }
  const { week, month, lastMonth } = summarize(days, at(2027, 1, 1))
  expect([week.messages, month.messages, lastMonth.messages]).toEqual([101, 100, 1])
})

test('a week with a change of the clocks has all its days', () => {
  const days: DaysOfUse = { '2026-03-22': use({ messages: 1 }), '2026-03-23': use({ messages: 2 }), '2026-03-29': use({ messages: 4 }) }
  expect(summarize(days, at(2026, 3, 29, 23, 30)).week.messages).toBe(6)
})

test('a streak lives on until today is over', () => {
  const days: DaysOfUse = {
    '2026-12-14': use({ messages: 1 }),
    '2026-12-15': use({ messages: 1 }),
    '2026-12-16': use({ messages: 1 }),
    '2026-12-17': use({ tokens: 500 }),
  }
  expect(summarize(days, at(2026, 12, 17)).streak).toEqual({ now: 3, record: 3 })
  expect(summarize(days, at(2026, 12, 18)).streak).toEqual({ now: 0, record: 3 })
})

test('a record outlives a shorter streak and counts across a month', () => {
  const days: DaysOfUse = Object.fromEntries(
    ['2026-01-30', '2026-01-31', '2026-02-01', '2026-02-02', '2026-12-17'].map((day) => [day, use({ messages: 1 })]),
  )
  expect(summarize(days, at(2026, 12, 17)).streak).toEqual({ now: 1, record: 4 })
})

test('nothing used yet', () => {
  const none = summarize({}, at(2026, 12, 17))
  expect(none).toEqual({ week: NO_USE, month: NO_USE, lastMonth: NO_USE, best: undefined, streak: { now: 0, record: 0 } })
})

test('the best day goes by tokens', () => {
  const days: DaysOfUse = { '2026-12-10': use({ tokens: 100 }), '2026-12-11': use({ tokens: 300 }) }
  const { best, month } = summarize(days, at(2026, 12, 17))
  expect([best, month.tokens]).toEqual([{ day: '2026-12-11', tokens: 300 }, 400])
})

test('adding use sums and leaves the input alone', () => {
  const days: DaysOfUse = { '2026-12-17': use({ messages: 1, tokens: 10, ms: 5 }) }
  const next = addUse(days, '2026-12-17', use({ messages: 1, tokens: 20, ms: 5 }))
  expect(next['2026-12-17']).toEqual({ messages: 2, tokens: 30, ms: 10 })
  expect(days['2026-12-17']).toEqual(use({ messages: 1, tokens: 10, ms: 5 }))
  expect(Object.keys(addUse(next, '2020-01-01', use({ messages: 1 })))).toHaveLength(2)
})

test('what is taken back goes off the last days first', () => {
  const days: DaysOfUse = { '2026-12-14': use({ messages: 2, tokens: 10_000, ms: 7 }), '2026-12-16': use({ tokens: 5_000 }) }
  expect(takeFed(days, 8_000)).toEqual({ '2026-12-14': use({ messages: 2, tokens: 7_000, ms: 7 }), '2026-12-16': use({}) })
  expect(takeFed(days, 99_000)).toEqual({ '2026-12-14': use({ messages: 2, ms: 7 }), '2026-12-16': use({}) })
  expect(days['2026-12-16']?.tokens).toBe(5_000)
})

/** The text a grid comes to, as the pet reads on screen. */
const textOf = (grid: Grid) => paint(grid, rabbit.palette).flatMap(runs => runs.map(run => run.text)).join('')

type Test = Parameters<Extract<Parameters<typeof test>[1], (...args: never[]) => unknown>>

const NOW = at(2026, 12, 17)
const TODAY = '2026-12-17'
const USAGE = { input_tokens: 100, output_tokens: 20, cache_creation_input_tokens: 30, cache_read_input_tokens: 5_000, model: 'claude-opus-5-5' }
const BESIDE = { plugin: 'sidelings', component: 'BesidePrompt', surface: 'terminal', props: { maxColumns: 40, floatRows: 8, floatColumns: 40, isWorking: false, view: {} } } as const

/** A rabbit that is out, a store of versions, and the hooks Claude Code would run below ours. `refused` are the keys it will not write. */
function start([$, on]: Test, saved: Record<string, unknown> = {}, refused: string[] = [], reply?: string) {
  mock.clock(on, { now: NOW })
  const entries = new Map<string, { value: unknown; version: number }>(
    Object.entries({ settings: { pet: 'rabbit' }, ...saved }).map(([key, value]) => [key, { value, version: 1 }]),
  )
  on('store.get', (_, e) => entries.get(e.key) ?? { value: undefined, version: 0 })
  on('store.set', (_, e) => {
    if (refused.includes(e.key)) throw new Error('no room')
    const version = entries.get(e.key)?.version ?? 0
    if (e.ifVersion !== undefined && e.ifVersion !== version) return { value: { isSet: false, version } }
    entries.set(e.key, { value: e.value, version: version + 1 })
    return { value: { isSet: true, version: version + 1 } }
  })
  on('prompt.submit', (_, e) => ({ text: e.text }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.register', () => ({ value: { command: 'sidelings' } }))
  on('agent.list', () => ({ value: [] }))
  on('model.complete', () => ({ value: reply === undefined ? { isAnswered: false, reason: 'empty-reply', usage: USAGE } : { isAnswered: true, text: reply, usage: USAGE } }) as const)
  let turns = 0
  return {
    message: (more: { origin?: { kind: 'composer' | 'scheduled-trigger' }; command?: string; isMeta?: boolean } = {}) =>
      $.prompt.submit({ text: 'fix the login', wait: false, origin: { kind: 'composer' }, ...more } as never),
    turn: (more: Record<string, unknown> = {}) => {
      turns += 1
      return $.turn.complete({ answer: 'Here it is.', durationMs: 60_000, isAborted: false, turnId: `t${turns}`, reason: 'answer', usage: USAGE, ...more } as never)
    },
    run: (args: string) => $.command.run({ command: 'sidelings', args, origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } }),
    day: () => (entries.get('use')?.value as { days?: Record<string, unknown> } | undefined)?.days?.[TODAY],
    use: () => entries.get('use')?.value,
    together: () => entries.get('together')?.value,
    bowl: () => (entries.get('bowl')?.value as { tokens: number } | undefined)?.tokens,
    /** What the pet shows now. */
    shown: async () => {
      const ui = await $.ui.mount(BESIDE)
      const drawn = (await ui.find({ type: 'Box', in: 'pet' }))?.text.replaceAll('\n', '')
      await ui.unmount()
      return drawn
    },
  }
}

test('what is fed counts, and what is taken back does not', async (...test) => {
  const { run, day } = start(test)
  await run('feed 50k')
  await run('punish 20k')
  expect(day()).toEqual({ messages: 0, tokens: 30_000, ms: 0 })
})

test('a full bowl takes no more, and no more is counted', async (...test) => {
  const { run, day, bowl } = start(test, { bowl: { tokens: 9_990_000, days: {} } })
  await run('feed 50k')
  expect([bowl(), (day() as { tokens: number }).tokens]).toEqual([10_000_000, 10_000])
  await run('feed 50k')
  expect((day() as { tokens: number }).tokens).toBe(10_000)
})

test('taking back from a bowl nobody fed writes nothing', async (...test) => {
  const { run, use } = start(test, { bowl: { tokens: 30_000, days: {} } })
  await run('punish 20k')
  expect(use()).toBeUndefined()
})

test('the tokens of Claude do not count', async (...test) => {
  const { turn, day, together } = start(test)
  await turn({ agentId: 'a1' })
  expect(day()).toBeUndefined()
  expect(together()).toBeUndefined()
  await turn()
  expect(day()).toEqual({ messages: 0, tokens: 0, ms: 60_000 })
  expect(together()).toEqual({ rabbit: 60_000 })
})

test('a stopped turn counts its time, and a time that is no number nothing', async (...test) => {
  const { turn, day } = start(test)
  await turn({ reason: 'aborted', isAborted: true, usage: undefined })
  await turn({ durationMs: NaN })
  await turn({ durationMs: -5 })
  expect(day()).toEqual({ messages: 0, tokens: 0, ms: 60_000 })
})

test('the bites of the pet do not count', async (...test) => {
  const { turn, bowl, day } = start(test, { bowl: { tokens: 1_000_000, days: {} } }, [], 'Done.')
  await turn()
  expect(bowl()).toBeLessThan(1_000_000)
  expect(day()).toEqual({ messages: 0, tokens: 0, ms: 60_000 })
})

test('only what the person writes is a message', async (...test) => {
  const { message, day } = start(test)
  await message()
  expect((day() as { messages: number }).messages).toBe(1)
  await message({ command: 'sidelings' })
  await message({ isMeta: true })
  await message({ origin: { kind: 'scheduled-trigger' } })
  expect((day() as { messages: number }).messages).toBe(1)
})

test('the first entry says since when, and later ones keep it', async (...test) => {
  const { message, run, use } = start(test)
  await run('feed 10k')
  await message()
  expect((use() as { since: number }).since).toBe(NOW)
})

test('a hidden pet gets no time', async (...test) => {
  const { turn, day, together } = start(test, { settings: { pet: 'rabbit', isHidden: true } })
  await turn()
  expect((day() as { ms: number }).ms).toBe(60_000)
  expect(together()).toBeUndefined()
})

test('ten turns ending at once are all counted', async (...test) => {
  const { turn, day } = start(test)
  await Promise.all(Array.from({ length: 10 }, () => turn()))
  expect((day() as { ms: number }).ms).toBe(600_000)
})

test('ten feedings at once are all counted', async (...test) => {
  const { run, day } = start(test)
  await Promise.all(Array.from({ length: 10 }, () => run('feed 10k')))
  expect((day() as { tokens: number }).tokens).toBe(100_000)
})

test('a store that refuses does not stop the turn, the pet or the other key', async (...test) => {
  const { turn, together, shown } = start(test, {}, ['use'])
  const done = await turn()
  expect(done.text).toBe('Here it is.')
  expect(together()).toEqual({ rabbit: 60_000 })
  // After a turn of a minute the pet is delighted, as it is where all is written.
  expect(await shown()).toBe(textOf(rabbit.animations.special[0].grid))
})

test('a store that refuses does not stop the message', async (...test) => {
  const { message, use } = start(test, {}, ['use'])
  expect((await message()).text).toBe('fix the login')
  expect(use()).toBeUndefined()
})

test('a store that refuses does not stop the feeding', async (...test) => {
  const { run, bowl, shown } = start(test, {}, ['use'])
  expect((await run('feed 50k')).text).toContain('In the bowl: 50,000 tokens')
  expect(bowl()).toBe(50_000)
  expect(await shown()).toBe(textOf(rabbit.animations.eat[0].grid))
})

test('what is damaged is read as nothing, and the good days stay', async (...test) => {
  const GOOD = { messages: 1, tokens: 2, ms: 4 }
  const { message, turn, use, together } = start(test, {
    use: { since: 'x', days: { a: null, '2026-02-31': GOOD, '2026-01-05': { ...GOOD, tokens: NaN }, '2026-01-06': { messages: 1 }, '2026-01-07': { ...GOOD, cached: 9, models: { a: 1 } } } },
    together: { rabbit: 'x', owl: 5, ghost: -2 },
  })
  await message()
  await turn()
  expect(use()).toEqual({ since: NOW, days: { '2026-01-07': GOOD, [TODAY]: { messages: 1, tokens: 0, ms: 60_000 } } })
  expect(together()).toEqual({ owl: 5, rabbit: 60_000 })
})

for (const [name, saved] of [['a text', 'x'], ['a day that is null', { days: { a: null } }], ['days that are a number', { days: 3 }], ['a list', [1]]] as const) {
  test(`${name} in place of the use is read as nothing`, async (...test) => {
    const { message, use } = start(test, { use: saved, together: 'x' })
    await message()
    expect(use()).toEqual({ since: NOW, days: { [TODAY]: { ...NO_USE, messages: 1 } } })
  })
}

const PANE = {
  plugin: 'sidelings',
  component: 'Pane',
  requestId: 'profile',
  props: { title: 'Profile', isFocused: true, bodyColumns: 100, placement: 'full', scroll: { offset: 0, bodyRows: 40 }, view: {} },
} as const
const NO_BOWL = { tokens: 0, days: {} }
const NEW = { level: 1, exp: 0, isTop: false }
const command = (args: string) =>
  ({ command: 'sidelings', args, origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } }) as const
const SAVED = {
  use: {
    since: at(2026, 11, 30),
    days: {
      '2026-11-30': use({ messages: 7, tokens: 80_000, ms: 3_600_000 }),
      '2026-12-14': use({ messages: 42, tokens: 1_250_000, ms: 23.5 * 3_600_000 }),
    },
  },
  together: { owl: 60_000, rabbit: 41 * 3_600_000 },
  // One of them is no longer there.
  pets: { rabbit: 1, beaver: 2, nosuch: 3 },
  growth: { level: 4, exp: 750.6 },
  bowl: { tokens: 50_000, days: { '2026-12-16': { remarks: 2, input: 3_000, output: 1_000 }, '2026-12-17': { remarks: 1, input: 1_000, output: 500 } } },
}
const EATEN = ['tokens', 'remarks', 'cost', 'Bowl', '50k', '22', '$0.01', 'Today', '1.5k', '1', '$0.0003', '31 days', '5.5k', '3', '$0.0011']
/** Two parts of a value do not break inside, so their blanks are hard ones. */
const soft = (text: unknown) => String(text).replace(/[\u00a0\u202f]/g, ' ')

for (const surface of ['terminal', 'desktop', 'vscode'] as const) {
  test(`the profile shows what was used, on ${surface}`, async ($, on) => {
    mock.clock(on, { now: NOW })
    mock.store(on, SAVED)
    const ui = await $.ui.mount({ ...PANE, surface })
    const texts = (await ui.findAll({ type: 'Text' })).map(({ text }) => soft(text))
    // The panel draws names with a bar or a value after them as pictures.
    const pictures = (await ui.findAll({ type: 'Svg' })).map(({ props }) => soft(props.alt))
    const used = texts.slice(texts.indexOf('tokens fed'), texts.indexOf('80k') + 2)
    const row = ['1.25M', '42']
    expect(used).toEqual(['tokens fed', 'messages', 'This week', ...row, 'This month', ...row, 'Last month', '80k', '7'])
    for (const text of ['Your profile', '750 / 1,500 EXP']) expect(texts).toContain(text)
    const facts = [
      ['Favourite pet', 'Rabbit · 41 hrs'],
      ['Pets', '2'],
      ['Streak', '0 days · best: 1 day'],
      ['Biggest day', '14 Dec 2026 · 1.25M tokens'],
      ['Work time', '23 hrs this month'],
      ['Since', '30 Nov 2026'],
    ]
    expect(texts.slice(texts.indexOf('tokens'), texts.indexOf('$0.0011') + 1)).toEqual(EATEN)
    if (surface === 'vscode') expect(pictures).toEqual(['Level 4: 50%', 'rabbit', facts.map(([name, value]) => `${name}: ${value}`).join('\n')])
    else {
      expect(texts).toContain('Level 4')
      expect(texts.slice(texts.indexOf('Favourite pet'), texts.indexOf('tokens') - 1)).toEqual(facts.flat())
    }
    await ui.unmount()
  })
}

test('at the top there is no number, so that nobody is told how many creatures there are', async ($, on) => {
  mock.clock(on, { now: NOW })
  const all = Object.keys(CREATURES)
  mock.store(on, { pets: Object.fromEntries(all.map((id, day) => [id, day + 1])), growth: { level: all.length, exp: 1_500 } })
  on('ui.open', () => ({ value: { isPlaced: false, reason: 'no room' } }))
  for (const surface of ['terminal', 'desktop', 'vscode'] as const) {
    const ui = await $.ui.mount({ ...PANE, surface })
    const shown = [...(await ui.findAll({ type: 'Text' })).map(({ text }) => text), ...(await ui.findAll({ type: 'Svg' })).map(({ props }) => String(props.alt))].join('\n')
    expect([surface, shown.includes('MAX'), shown.includes('1,500 / 1,500 EXP'), shown.includes(`Level ${all.length}`)]).toEqual([surface, true, true, false])
    await ui.unmount()
  }
  expect((await $.command.run(command('profile')))?.text).toMatch(/^MAX /)
})

test('a profile with nothing in it yet', async ($, on) => {
  mock.clock(on, { now: NOW })
  mock.store(on)
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  const texts = (await ui.findAll({ type: 'Text' })).map(({ text }) => text)
  // Two amounts in three periods, all facts but the number of pets, and three amounts for the bowl, today and the last days.
  expect(texts.filter(text => text === '–')).toHaveLength(20)
  expect(texts.join()).not.toMatch(/NaN|undefined|Invalid/)
  await ui.unmount()
})

test('a period with only messages has no tokens, and one with only tokens no messages', async ($, on) => {
  mock.clock(on, { now: NOW })
  mock.store(on, { use: { since: 1, days: { '2026-11-30': use({ messages: 7 }), '2026-12-14': use({ tokens: 50_000 }) } } })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  const texts = (await ui.findAll({ type: 'Text' })).map(({ text }) => text)
  const used = texts.slice(texts.indexOf('This week'), texts.indexOf('Favourite pet'))
  expect(used).toEqual(['This week', '50k', '–', 'This month', '50k', '–', 'Last month', '–', '7'])
  await ui.unmount()
})

test('a pet that is gone is not the favourite', async ($, on) => {
  mock.clock(on, { now: NOW })
  mock.store(on, { settings: { isHidden: true }, together: { nosuch: 9e9, constructor: 9e9, rabbit: 60_000 } })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  const texts = (await ui.findAll({ type: 'Text' })).map(({ text }) => soft(text))
  expect(texts[texts.indexOf('Favourite pet') + 1]).toBe('Rabbit · 1 min')
  await ui.unmount()
})

test('where it has no room it is told in words', async ($, on) => {
  mock.clock(on, { now: NOW })
  mock.store(on, SAVED)
  let isPlaced = true
  const asked: unknown[] = []
  on('ui.open', (_, e) => {
    asked.push([e.id, e.placement, e.rows])
    return { value: isPlaced ? { isPlaced } : { isPlaced, reason: 'no room' } }
  })
  expect((await $.command.run(command('profile')))?.text).toBe('Here is your profile.')
  expect(asked).toEqual([['profile', 'full', PANE_ROWS.profile]])
  isPlaced = false
  expect(soft((await $.command.run(command('profile')))?.text).split('\n')).toEqual([
    'Level 4       750 / 1,500 EXP',
    'This week     tokens fed: 1.25M, messages: 42',
    'This month    tokens fed: 1.25M, messages: 42',
    'Last month    tokens fed: 80k, messages: 7',
    'Favourite pet Rabbit · 41 hrs',
    'Pets          2',
    'Streak        0 days · best: 1 day',
    'Biggest day   14 Dec 2026 · 1.25M tokens',
    'Work time     23 hrs this month',
    'Since         30 Nov 2026',
    'Bowl          tokens: 50k, remarks: 22, cost: $0.01',
    'Today         tokens: 1.5k, remarks: 1, cost: $0.0003',
    '31 days       tokens: 5.5k, remarks: 3, cost: $0.0011',
  ])
})

test('the settings take the place of the profile, and it can be closed', async ($, on) => {
  mock.clock(on, { now: NOW })
  mock.store(on)
  const done: string[] = []
  on('ui.close', (_, e) => {
    done.push(`close ${e.id}`)
    return { value: undefined }
  })
  on('ui.open', (_, e) => {
    done.push(`open ${e.id}`)
    return { value: { isPlaced: true } }
  })
  on('ui.panes', () => ({ value: [] }))
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: 'profile-settings' })
  expect(done).toEqual(['close profile', 'open settings'])
  await ui.press({ key: 'close' })
  expect(done.slice(2)).toEqual(['close profile'])
  await ui.unmount()
})

test('time and days are written as in the language', () => {
  const { span, days } = wordsIn('pl')
  expect([span(41 * 3_600_000), span(720_000), days(1), days(6)].map(soft)).toEqual(['41 godz.', '12 min', '1 dzień', '6 dni'])
  expect((['de', 'es', 'fr'] as const).map(language => soft(wordsIn(language).days(6)))).toEqual(['6 Tage', '6 días', '6 jours'])
  // Only whole hours, and whole minutes under one.
  expect([span(2 * 3_600_000 - 1), span(3_600_000 - 1), span(59_999)].map(soft)).toEqual(['1 godz.', '59 min', '0 min'])
})

/** Where all on the profile stands, in a window of this size. */
async function placed($: Test[0], surface: 'terminal' | 'desktop' | 'vscode', bodyColumns: number, bodyRows = 40, placement: 'full' | 'inline' = 'full') {
  const ui = await $.ui.mount({ ...PANE, surface, props: { ...PANE.props, bodyColumns, placement, scroll: { offset: 0, bodyRows } } })
  const all = placeAll(await ui.drawn(), bodyColumns, surface === 'vscode')
  await ui.unmount()
  const find = (key: string) => all.find(one => one.key === key)
  const get = (key: string): Placed => {
    const one = find(key)
    if (one === undefined) throw new Error(`no ${key}`)
    return one
  }
  return { all, find, get, texts: all.filter(({ type }) => type === 'Text').map(({ text }) => soft(text)) }
}
/** How much more room there is on one side of `one` than on the other. */
const offCentre = (one: Placed, from: number, to: number) => Math.abs(one.x - from - (to - one.x - one.width))
const bottomOf = ({ y, height }: Placed) => y + height

for (const surface of ['terminal', 'desktop'] as const) {
  test(`the profile fills the window, with the pet on one side and the numbers on the other, on ${surface}`, async ($, on) => {
    mock.clock(on, { now: NOW })
    mock.store(on, SAVED)
    for (const [columns, rows] of [[120, 40], [121, 40], [200, 50], [80, 30], [80, 24], [50, 40], [50, 31]] as const) {
      const { all, get } = await placed($, surface, columns, rows)
      const [frame, pet, used, facts, eaten, close] = [get('frame'), get('portrait'), get('used'), get('facts'), get('eaten'), get('close')]
      expect([frame.x, frame.y, frame.width]).toEqual([0, 0, columns])
      // The buttons stand under the frame, on the last row.
      expect([bottomOf(frame) <= close.y, bottomOf(close), all[0]?.height]).toEqual([true, rows, rows])
      // The facts are under the table, and what was eaten under them, all as wide.
      expect([eaten.x, eaten.width, eaten.y > bottomOf(facts) - 1]).toEqual([used.x, used.width, true])
      expect([facts.x, facts.width, facts.y > bottomOf(used) - 1]).toEqual([used.x, used.width, true])
      if (columns >= 80) {
        expect(pet.x + pet.width).toBeLessThan(used.x)
        // The same room at both sides, and the two in the middle of each other.
        expect(Math.abs(pet.x - (columns - used.x - used.width))).toBeLessThanOrEqual(2)
        expect(Math.abs(pet.y + pet.height / 2 - (used.y + bottomOf(eaten)) / 2)).toBeLessThanOrEqual(1)
      } else {
        expect(offCentre(pet, 0, columns)).toBeLessThanOrEqual(1)
        expect(bottomOf(pet)).toBeLessThanOrEqual(used.y)
      }
      // Rows left over are as many over them as under them.
      const exp = all.find(({ type, text }) => type === 'Text' && text.includes('EXP'))
      const [top, bottom] = [Math.min(pet.y, used.y), Math.max(bottomOf(pet), bottomOf(eaten))]
      expect(Math.abs(top - bottomOf(exp ?? frame) - (bottomOf(frame) - 1 - bottom))).toBeLessThanOrEqual(1)
    }
  })
}

test('a wide window does not tear the table apart', async ($, on) => {
  mock.clock(on, { now: NOW })
  mock.store(on, SAVED)
  for (const columns of [120, 200, 300]) expect((await placed($, 'terminal', columns)).get('used').width).toBeLessThanOrEqual(45)
})

test('the panel has the pet beside the numbers too', async ($, on) => {
  mock.clock(on, { now: NOW })
  mock.store(on, SAVED)
  for (const columns of [100, 60, 40]) {
    const { get } = await placed($, 'vscode', columns)
    const [frame, pet, used, facts] = [get('frame'), get('portrait'), get('used'), get('facts')]
    expect([frame.x, frame.width]).toEqual([0, columns])
    expect(bottomOf(used)).toBeLessThanOrEqual(facts.y)
    if (columns >= 60) {
      expect(pet.x + pet.width).toBeLessThan(used.x)
      expect(facts.x).toBe(used.x)
    } else {
      expect(offCentre(pet, 0, columns)).toBeLessThanOrEqual(1)
      expect(bottomOf(pet)).toBeLessThanOrEqual(used.y)
    }
  }
})

test('a low window takes the pet before the words', async ($, on) => {
  mock.clock(on, { now: NOW })
  mock.store(on, SAVED)
  const rowsOfPet: number[] = []
  for (const [columns, rows] of [[80, 60], [80, 24], [80, 18], [80, 16], [50, 60], [50, 28], [50, 26]] as const) {
    const { all, find, texts } = await placed($, 'terminal', columns, rows)
    rowsOfPet.push(find('portrait')?.height ?? 0)
    for (const text of ['This week', 'This month', 'Last month', 'Favourite pet', 'Pets', 'Streak', 'Biggest day', 'Work time', 'Since']) expect(texts).toContain(text)
    // All of the words take 20 rows; a lower window scrolls.
    expect(all[0]?.height).toBe(Math.max(rows, 20))
  }
  // Twice as large and no more, then as it is, and over the words gone in the end.
  expect(rowsOfPet).toEqual([14, 14, 7, 7, 14, 7, 0])
})

for (const surface of ['terminal', 'desktop', 'vscode'] as const) {
  test(`the profile is drawn in the smallest windows too, on ${surface}`, async ($, on) => {
    mock.clock(on, { now: NOW })
    mock.store(on, SAVED)
    for (const [columns, rows] of [[24, 40], [20, 40], [15, 40], [6, 40], [40, 5], [40, 3]] as const) {
      const { find, texts } = await placed($, surface, columns, rows)
      expect([columns, rows, find('close') !== undefined, texts.includes('750 / 1,500 EXP')]).toEqual([columns, rows, true, true])
    }
  })
}

test('the pet on the profile is the one that is out', async ($, on) => {
  mock.clock(on, { now: NOW })
  mock.store(on, { ...SAVED, settings: { pet: 'beaver' } })
  const cells = beaver.width / CELL_WIDTH
  expect(cells).toBe(Math.max(...Object.values(CREATURES).map(({ width }) => width / CELL_WIDTH)))
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect((await ui.find({ type: 'Client', key: 'pet' }))?.props.props).toMatchObject({ creature: 'beaver' })
  await ui.unmount()
  for (const columns of [40, 80, 120]) {
    const { get } = await placed($, 'terminal', columns)
    const { x, width } = get('pet')
    expect([width % cells, x >= 3, x + width <= columns - 3]).toEqual([0, true, true])
  }
})

test('the pet beside the prompt goes while the profile is open above it', async ($, on) => {
  const clock = mock.clock(on, { now: NOW })
  mock.store(on)
  on('ui.close', () => ({ value: undefined }))
  on('ui.panes', () => ({ value: [] }))
  const beside = await $.ui.mount(BESIDE)
  expect(await beside.find({ key: 'pet' })).toBeDefined()
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal', props: { ...PANE.props, placement: 'inline' } })
  await clock.advance(1)
  expect(await beside.find({ key: 'pet' })).toBeUndefined()
  expect(await ui.findAll({ key: 'pet' })).toHaveLength(1)
  await ui.press({ key: 'close' })
  expect(await beside.find({ key: 'pet' })).toBeDefined()
  await ui.unmount()
  await beside.unmount()
})

test('above the prompt the profile is only as high as what is on it', async ($, on) => {
  mock.clock(on, { now: NOW })
  mock.store(on, SAVED)
  const { all, find } = await placed($, 'terminal', 80, PANE_ROWS.profile, 'inline')
  expect(find('portrait')).toBeDefined()
  expect(all[0]?.height).toBeLessThanOrEqual(PANE_ROWS.profile)
})

test('the EXP stands in the middle under the bar', async ($, on) => {
  mock.clock(on, { now: NOW })
  // All of the bar is in one colour then.
  mock.store(on, { ...SAVED, growth: { level: 4, exp: 0 } })
  for (const columns of [40, 80, 120]) {
    const { all } = await placed($, 'terminal', columns)
    const exp = all.find(({ type, text }) => type === 'Text' && text.includes('EXP'))
    const bar = all.find(({ type, text }) => type === 'Text' && /^▆+$/.test(text))
    if (exp === undefined || bar === undefined) throw new Error('no EXP or no bar')
    expect(exp.y).toBe(bar.y + 1)
    expect(offCentre(exp, bar.x, bar.x + bar.width)).toBeLessThanOrEqual(1)
  }
  const { all } = await placed($, 'vscode', 60)
  const exp = all.find(({ type, text }) => type === 'Text' && text.includes('EXP'))
  // The bar is in the picture, from 88 pixels on to 38 before its end; a column has 7, and the frame with its room 3 of them.
  if (exp === undefined) throw new Error('no EXP')
  expect(offCentre(exp, 3 + 88 / 7, 60 - 3 - 38 / 7)).toBeLessThanOrEqual(1)
})

test('of two pets with one name the time of the larger is told, and under a minute none', () => {
  const { facts } = profileOf({ days: { [TODAY]: use({ ms: 59_999 }) } }, [{ name: 'Rex', ms: 3_600_000 }, { name: 'Rex', ms: 60_000 }], 2, NO_BOWL, NOW, wordsIn('en'), NEW)
  expect(facts.slice(0, 2).map(fact => fact.map(soft))).toEqual([['Favourite pet', 'Rex · 1 hr'], ['Pets', '2']])
  expect(facts.find(([name]) => name === 'Work time')?.[1]).toBe('–')
  const [favourite] = profileOf({ days: {} }, [{ name: 'Rex', ms: 59_999 }], 1, NO_BOWL, NOW, wordsIn('en'), NEW).facts
  expect(soft(favourite?.[1])).toBe('Rex · –')
})

test('what was used is told with the signs of the language', () => {
  const told = (['en', 'fr', 'ja'] as const).map(language => {
    const words = wordsIn(language)
    return tellProfile(profileOf({ days: { [TODAY]: use({ tokens: 500, messages: 7 }) } }, [], 0, NO_BOWL, NOW, words, NEW), words)[1]
  })
  expect(told).toEqual(['This week     tokens fed: 500, messages: 7', 'Cette semaine servis : 500, messages : 7', '今週          あげた量：500、メッセージ：7'])
})

for (const language of LANGUAGE_CODES) {
  test(`the table fits a narrow window, in ${language}`, async ($, on) => {
    mock.clock(on, { now: NOW })
    // More than anybody uses, so that the amounts are as wide as they get.
    const most = use({ messages: 998_700, tokens: 99_876_000, ms: 1 })
    mock.store(on, { settings: { language }, use: { since: 1, days: { '2026-11-30': most, '2026-12-14': most } }, bowl: { tokens: 10_000_000, days: { [TODAY]: { remarks: 9_999, input: 14_000_000, output: 7_000_000 } } } })
    for (const bodyColumns of [40, 80, 120]) {
      const ui = await $.ui.mount({ ...PANE, surface: 'terminal', props: { ...PANE.props, bodyColumns } })
      const boxes = await ui.findAll({ type: 'Box' })
      expect(boxes.filter(({ props }) => Number(props.width) > bodyColumns)).toEqual([])
      const inside = Number((await ui.find({ key: 'used' }))?.props.width)
      const all = placeAll(await ui.drawn(), bodyColumns)
      // Nothing stands out of the frame, also where a line cannot be broken.
      expect(all.filter(({ x, width, type }) => type === 'Text' && (x < 3 || x + width > bodyColumns - 3))).toEqual([])
      expect(all.find(({ key }) => key === 'portrait')).toBeDefined()
      expect(inside).toBeLessThanOrEqual(bodyColumns - 6)
      const cells = boxes.filter(({ key }) => /^(used|eaten)-\d-\d$/.test(String(key)))
      const wrapped = cells.filter(({ text, props }) => columnsOf(text) > Number(props.width))
      expect(wrapped).toEqual([])
      for (const row of ['used-0', 'used-1', 'used-2', 'used-3', 'eaten-0', 'eaten-1', 'eaten-2', 'eaten-3']) {
        const widths = cells.filter(({ key }) => key?.startsWith(`${row}-`)).map(({ props }) => Number(props.width))
        expect(widths).toHaveLength(row.startsWith('used') ? 3 : 4)
        // At least one free column between two of them.
        expect(widths.reduce((sum, width) => sum + width + 1, -1)).toBeLessThanOrEqual(inside)
      }
      await ui.unmount()
    }
  })
}

for (const language of LANGUAGE_CODES) {
  test(`a narrow panel makes the pet smaller and keeps it, in ${language}`, async ($, on) => {
    mock.clock(on, { now: NOW })
    const most = use({ messages: 998_700, tokens: 99_876_000, ms: 700 * 3_600_000 })
    // A wide pet, and facts that take more lines the narrower the panel is.
    mock.store(on, { settings: { language, pet: 'axolotl' }, use: { since: 1, days: { '2026-11-30': most, '2026-12-14': most } }, together: { axolotl: 700 * 3_600_000 }, pets: { axolotl: 1 } })
    for (const columns of [60, 40, 36, 30]) {
      const { get } = await placed($, 'vscode', columns)
      const pet = get('portrait')
      expect([columns, pet.width > 0, pet.x >= 3, pet.x + pet.width <= columns - 3]).toEqual([columns, true, true, true])
      const used = get('used')
      if (pet.x + pet.width > used.x) {
        expect(bottomOf(pet)).toBeLessThanOrEqual(used.y)
        expect(offCentre(pet, 0, columns)).toBeLessThanOrEqual(1)
      }
    }
  })
}
