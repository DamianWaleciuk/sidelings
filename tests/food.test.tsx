import { expect, mock } from 'claude-code/testing'

import rabbit from '../src/creatures/catalog/rabbit'
import { dayOf } from '../src/day'
import { BITE, FULL } from '../src/food/bowl'
import { addToDay, paceOf, showDollars, totalOf, worthOf } from '../src/food/costs'
import { foodsOf, parseTokens } from '../src/food/foods'
import { HARD_SPACE } from '../src/text-width'
import { wordsIn } from '../src/words'
import { test } from './kit'

const PANE = {
  plugin: 'sidelings',
  component: 'Pane',
  requestId: 'feed',
  props: { title: 'Feed', isFocused: true, bodyColumns: 100, placement: 'inline', scroll: { offset: 0, bodyRows: 13 }, view: {} },
} as const

const command = (args: string) =>
  ({ command: 'sidelings', args, origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } }) as const

test('an amount is read as a person would write it', () => {
  const read = (text: string) => parseTokens(text, foodsOf(rabbit))
  expect(['50000', '50,000', '50k', '1.5m', 'Carrot'].map(read)).toEqual([50_000, 50_000, 50_000, 1_500_000, 10_000])
  expect(['', '0', '-5', '1,5m', 'stone', '5 k'].map(read)).toEqual(Array(6).fill(undefined))
})

test('the emptier the bowl, the rarer the remarks', () => {
  expect([1_000_000, 50_000, 49_999, 10_000, 9_999].map(paceOf)).toEqual([60_000, 60_000, 180_000, 180_000, 600_000])
})

test('worth goes by what was measured, then by what remarks really took', () => {
  expect(worthOf(2_180_000, {}).remarks).toBe(1_000)
  expect(showDollars(worthOf(21_800_000, {}).dollars)).toBe('$5.06')
  // What the README says of 50,000 tokens.
  const { remarks, dollars } = worthOf(50_000, {})
  expect([remarks, showDollars(dollars)]).toEqual([22, '$0.01'])
  expect(worthOf(850_000, { '2026-01-01': { remarks: 20, input: 32_000, output: 2_000 } }).remarks).toBe(500)
  expect([0, 0.00123, 0.1235].map(showDollars)).toEqual(['$0.00', '$0.0012', '$0.12'])
})

test('a bite holds an ordinary remark, and the smallest dish at least one', () => {
  expect(BITE * worthOf(2_180_000, {}).remarks).toBeGreaterThan(2_180_000)
  expect(Math.min(...foodsOf(rabbit).map(({ tokens }) => tokens))).toBeGreaterThan(BITE)
})

test('a day adds up, and the last 31 days are kept', () => {
  const tally = { remarks: 1, input: 10, output: 1 }
  let days = {}
  for (let i = 0; i < 40; i += 1) days = addToDay(days, dayOf(Date.UTC(2026, 0, 1 + i, 12)), tally)
  expect(Object.keys(days)).toHaveLength(31)
  expect(Object.keys(days).at(-1)).toBe('2026-02-09')
  expect(totalOf(addToDay(days, '2026-02-09', tally)).remarks).toBe(32)
})

for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
  test(`a food on the menu goes into the bowl, and can be taken back, on ${surface}`, async ($, on) => {
    mock.clock(on)
    mock.store(on)
    const ui = await $.ui.mount({ ...PANE, surface })
    expect(await ui.find({ type: 'Text', text: 'The bowl is empty.' })).toBeDefined()
    expect(await ui.find({ key: 'take-all' })).toBeUndefined()

    await ui.press({ key: 'food-apple' })
    await ui.press({ key: 'food-carrot' })
    expect(await ui.find({ type: 'Text', text: /In the bowl: 60,000 tokens/ })).toBeDefined()

    await ui.press({ key: 'take-half' })
    expect(await ui.find({ type: 'Text', text: /In the bowl: 30,000 tokens/ })).toBeDefined()
    await ui.press({ key: 'take-all' })
    expect(await ui.find({ type: 'Text', text: 'The bowl is empty.' })).toBeDefined()
    await ui.unmount()
  })
}

test('the pet is fed and punished by command, with no more than fits or is there', async ($, on) => {
  mock.clock(on)
  mock.store(on)
  const run = async (args: string) => (await $.command.run(command(args)))?.text
  expect(await run('feed 50k')).toContain('In the bowl: 50,000 tokens')
  expect(await run('feed 11m')).toContain('Too much')
  expect(await run('feed stone')).toContain('carrot, apple')
  expect(await run('punish 20k')).toContain('gave back 20,000 tokens. In the bowl: 30,000')
  expect(await run('punish')).toContain('gave back 30,000 tokens. The bowl is empty.')
})

test('in another language a dish goes by its name there, and numbers look as people write them', async ($, on) => {
  mock.clock(on)
  mock.store(on, { settings: { language: 'de' } })
  const run = async (args: string) => (await $.command.run(command(args)))?.text
  expect(await run('feed Möhre')).toContain('Im Napf: 10.000 Tokens')
  expect(await run('feed carrot')).toContain('Im Napf: 20.000 Tokens')
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: '1 Möhre' })).toBeDefined()
  await ui.unmount()
})

test('the menu and the settings are painted on the terminal as it is', async ($, on) => {
  mock.clock(on)
  mock.store(on)
  const opened: unknown[] = []
  on('ui.open', (_, e) => {
    opened.push([e.id, e.backgroundColor])
    return { value: { isPlaced: true } }
  })
  await $.command.run(command('feed'))
  await $.command.run(command('settings'))
  expect(opened).toEqual([['feed', 'transparent'], ['settings', 'transparent']])
})

test('a short number is never rounded up, nor wider than its place', () => {
  const { shortCount } = wordsIn('en')
  expect([0, 999, 1_000, 3_290, 999_999, 1_000_000, 9_999_999, FULL].map(shortCount)).toEqual(['0', '999', '1k', '3.2k', '999.9k', '1M', '9.99M', '10M'])
  expect([3_200, 1_250_000].map(wordsIn('pl').shortCount)).toEqual(['3,2k', '1,25M'])
})

test('the terminal tells what is in the bowl under the floor, which goes on from the lower line of the prompt', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on)
  on('ui.render', { component: 'StatusLine' }, ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>{e.props.text ?? ''}</Text>
  })
  const props = { maxColumns: 40, floatRows: 8, floatColumns: 40, isWorking: false, view: {} } as const
  const ui = await $.ui.mount({ plugin: 'sidelings', component: 'BesidePrompt', surface: 'terminal', props })
  const heights = async () => [(await ui.find({ key: 'bowl' }))?.props.bottom, (await ui.find({ key: 'floor' }))?.props.bottom]
  expect(await ui.find({ type: 'Text', in: 'bowl-line', text: `${rabbit.foodIcon}${HARD_SPACE}0` })).toBeDefined()
  await $.command.run(command('feed 50k'))
  expect(await ui.find({ type: 'Text', in: 'bowl-line', text: `${rabbit.foodIcon}${HARD_SPACE}50k` })).toBeDefined()
  expect(await heights()).toEqual([0, 1])

  // A status line of the person's own puts the prompt higher, and so the floor.
  const status = await $.ui.mount({ plugin: 'sidelings', component: 'StatusLine', surface: 'terminal', props: { text: 'one\ntwo', isManaged: false, isWorking: false, maxRows: 5, columns: 100 } })
  await clock.advance(1)
  expect(await heights()).toEqual([2, 3])
  await status.unmount()
  await ui.unmount()
})
