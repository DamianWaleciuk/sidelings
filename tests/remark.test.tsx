import { expect, mock, test } from 'claude-code/testing'

import { createWatcher } from '../src/pet/awareness/watcher'
import rabbit from '../src/creatures/catalog/rabbit'
import { BITE } from '../src/food/bowl'
import { PERSONALITIES, personalityOf } from '../src/personalities'
import { buildQuestion, readReply } from '../src/pet/question'

const CELL = {
  plugin: 'sidelings',
  component: 'BesidePrompt',
  surface: 'terminal',
  props: { maxColumns: 40, floatRows: 8, floatColumns: 40, isWorking: false, view: {} },
} as const

const wordsOf = (drawn = '') => drawn.replace(/[│╭╮╰╯─\s]+/g, ' ').trim()
const typed = (text: string) => ({ text, wait: false, origin: { kind: 'composer' } }) as const
const command = (args: string) =>
  ({ command: 'sidelings', args, origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } }) as const
const usage = { input_tokens: 700, output_tokens: 20, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 }
const FED = { bowl: { tokens: 1_000_000, days: {} } }
/** Nowhere to place the card, so that the stats come as text. */
const NO_ROOM = { value: { isPlaced: false, reason: 'no room' } } as const
const answer = (text: string) => ({ value: { isAnswered: true, text, usage } }) as const

test('a question holds the character, the prompt, the events and the earlier lines', () => {
  const { system, prompt } = buildQuestion({
    pet: 'rabbit',
    character: 'A grumpy pirate.',
    language: 'pl',
    nature: rabbit.nature,
    isHobbyOn: false,
    moment: 'error',
    work: { prompt: 'fix the login', events: ['edited login.ts', 'a step failed'] },
    said: ['Arr.'],
  })
  expect(system).toContain('A grumpy pirate.')
  expect(system).toContain('casual Polish')
  for (const part of ['fix the login', 'edited login.ts; a step failed', '- Arr.']) expect(prompt).toContain(part)
})

test('a reply becomes one plain line, silence, or nothing of use', () => {
  expect(readReply('"Login again? Yawn." 🐰\nAnd more.')).toBe('Login again? Yawn.')
  expect(readReply('\u001b[31mRed\u2026 it\u2019s late')).toBe("[31mRed... it's late")
  expect(readReply('¿Otra vez? „Łóżko” czeka…')).toBe('¿Otra vez? "Łóżko" czeka...')
  expect(readReply('「ログイン」か〜。眠い！😴')).toBe('「ログイン」かー。眠い！')
  expect(readReply('眠'.repeat(33))).toBeUndefined()
  expect(readReply(' - ')).toBeNull()
  expect(readReply('')).toBeUndefined()
  expect(readReply('x'.repeat(91))).toBeUndefined()
})

test('a personality is chosen by name or described', () => {
  expect(personalityOf(undefined, 'lazy')).toBe(PERSONALITIES.lazy)
  expect(personalityOf('lazy', 'lazy')).toBe(PERSONALITIES.lazy)
  expect(personalityOf('toString', 'lazy').character).toBe('toString')
  expect(personalityOf('a pirate', 'lazy')).toEqual({ ...PERSONALITIES.lazy, character: 'a pirate' })
  expect(personalityOf('grumpy', 'lazy')).toBe(PERSONALITIES.grumpy)
})

test('the watcher tells of the work without commands, paths or a whole long prompt', () => {
  const watcher = createWatcher()
  watcher.sawPrompt('x'.repeat(5_000), 14)
  watcher.sawTool({ file: 'C:\\secret\\Login.tsx', isError: false })
  watcher.sawTool({ command: 'curl -H "token: abc"', isError: true })
  expect(watcher.work()).toEqual({ prompt: 'x'.repeat(600), events: ['edited Login.tsx', 'a step failed'] })

  watcher.sawPrompt('next', 14)
  expect(watcher.work()).toEqual({ prompt: 'next', events: [] })
})

test('a fed pet says what the model answers, in the character described', async ($, on) => {
  mock.clock(on)
  mock.store(on, { bowl: { tokens: 100_000, days: {} } })
  on('ui.open', () => NO_ROOM)
  const asked: Array<{ system?: string; prompt: string }> = []
  on('model.complete', (_, e) => {
    asked.push(e)
    return answer('Client angry? I would hide.')
  })
  on('prompt.submit', (_, e) => ({ text: e.text }))
  await $.command.run(command('personality a Grumpy pirate'))
  const ui = await $.ui.mount(CELL)

  await $.prompt.submit(typed('the client is angry'))
  expect(wordsOf((await ui.find({ type: 'Box', in: 'bubble' }))?.text)).toBe('Client angry? I would hide.')
  expect(asked).toHaveLength(1)
  expect(asked[0]?.system).toContain('a Grumpy pirate')
  expect(asked[0]?.prompt).toContain('the client is angry')

  // What the remark took is gone from the bowl and counted.
  const stats = (await $.command.run(command('stats')))?.text
  expect(stats).toContain('In the bowl: 99,280 tokens')
  expect(stats).toContain('Today: 1 remarks, 700 tokens in, 20 out')
  await ui.unmount()
})

test('its own words stay until clicked, and nothing takes their place', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on, FED)
  let calls = 0
  on('model.complete', () => {
    calls += 1
    return answer(`Remark ${calls}.`)
  })
  on('prompt.submit', (_, e) => ({ text: e.text }))
  const ui = await $.ui.mount(CELL)
  const shown = async () => wordsOf((await ui.find({ type: 'Box', in: 'bubble' }))?.text)
  await $.prompt.submit(typed('fix the login'))
  await clock.advance(5 * 60_000)
  await $.prompt.submit(typed('fix the login'))
  await $.command.run(command('pet'))
  expect(await shown()).toBe('Remark 1.')
  expect(calls).toBe(1)

  await ui.pointer({ type: 'down', x: 3, y: 1, button: 'left', in: 'bubble' })
  expect(await ui.find({ key: 'bubble' })).toBeUndefined()
  await $.prompt.submit(typed('fix the login'))
  expect(await shown()).toBe('Remark 2.')
  await ui.unmount()
})

test('a hungry pet says so, not too often, and asks no model', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on, { bowl: { tokens: BITE - 1, days: {} } })
  let calls = 0
  on('model.complete', () => {
    calls += 1
    return answer('Hm.')
  })
  on('prompt.submit', (_, e) => ({ text: e.text }))
  const ui = await $.ui.mount(CELL)
  await $.prompt.submit(typed('fix the login'))
  expect([...rabbit.lines.en.hungry, ...PERSONALITIES.lazy.hungry]).toContain(wordsOf((await ui.find({ type: 'Box', in: 'bubble' }))?.text))

  await clock.advance(9 * 60_000)
  await $.prompt.submit(typed('fix the login'))
  expect(await ui.find({ key: 'bubble' })).toBeUndefined()
  await clock.advance(60_000)
  await $.prompt.submit(typed('fix the login'))
  expect(await ui.find({ key: 'bubble' })).toBeDefined()
  expect(calls).toBe(0)
  await ui.unmount()
})

test('a dash is silence', async ($, on) => {
  mock.clock(on)
  mock.store(on, FED)
  on('model.complete', () => answer('-'))
  on('prompt.submit', (_, e) => ({ text: e.text }))
  const ui = await $.ui.mount(CELL)
  await $.prompt.submit(typed('fix the login'))
  expect(await ui.find({ key: 'bubble' })).toBeUndefined()
  await ui.unmount()
})

for (const [reason, left] of [
  ['empty-reply', 1_000_000 - 720],
  // What a request cut short cost is not known, so the whole bite counts.
  ['aborted', 1_000_000 - BITE - usage.output_tokens],
] as const) {
  test(`a written line is said when the answer is ${reason}`, async ($, on) => {
    mock.clock(on)
    mock.store(on, FED)
    on('model.complete', () => ({ value: { isAnswered: false, reason, usage } }) as const)
    on('ui.open', () => NO_ROOM)
    on('prompt.submit', (_, e) => ({ text: e.text }))
    const ui = await $.ui.mount(CELL)
    await $.prompt.submit(typed('fix the login'))
    expect(PERSONALITIES.lazy.topics.login).toContain(wordsOf((await ui.find({ type: 'Box', in: 'bubble' }))?.text))
    expect((await $.command.run(command('stats')))?.text).toContain(`${left.toLocaleString('en-US')} tokens`)
    await ui.unmount()
  })
}

test('the prompt does not wait for the pet to think', async ($, on) => {
  mock.clock(on)
  mock.store(on, FED)
  let finish = () => {}
  const thinking = new Promise<void>(resolve => (finish = resolve))
  on('model.complete', async () => {
    await thinking
    return answer('Finally.')
  })
  on('prompt.submit', (_, e) => ({ text: e.text }))
  const sent = await $.prompt.submit(typed('fix the login'))
  expect(sent).toMatchObject({ text: 'fix the login' })
  finish()
})
