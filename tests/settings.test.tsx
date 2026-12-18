import { expect, mock, test } from 'claude-code/testing'

import { wordsIn } from '../src/words'

const PANE = {
  plugin: 'sidelings',
  component: 'Pane',
  requestId: 'settings',
  props: { title: 'Settings', isFocused: true, bodyColumns: 100, placement: 'inline', scroll: { offset: 0, bodyRows: 12 }, view: {} },
} as const

for (const surface of ['terminal', 'desktop', 'vscode'] as const) {
  test(`the language is picked in the settings, which are written in it at once, on ${surface}`, async ($, on) => {
    mock.clock(on)
    mock.store(on, { bowl: { tokens: 50_000, days: {} } })
    const ui = await $.ui.mount({ ...PANE, surface })
    const shows = async (text: string | RegExp) => (await ui.find({ type: 'Text', text })) !== undefined
    const label = async (key: string) => (await ui.find({ key }))?.props.label
    expect([await label('language-en'), await label('language-pl'), await label('close')]).toEqual(['✓ English', 'Polski', 'close'])
    // What is in the bowl is on the profile.
    expect([await shows('Language'), await shows('Bowl'), await shows(/tokens/)]).toEqual([true, false, false])

    await ui.press({ key: 'language-pl' })
    expect([await label('language-en'), await label('language-pl'), await label('close')]).toEqual(['English', '✓ Polski', 'zamknij'])
    expect(await shows('Język')).toBe(true)
    await ui.unmount()
  })
}

test('a language is chosen by code or name, and an unknown one is refused', async ($, on) => {
  mock.clock(on)
  mock.store(on, { settings: { language: 'xx' } })
  const run = async (args: string) =>
    (await $.command.run({ command: 'sidelings', args, origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } }))?.text
  expect(await run('language')).toContain('Language: English')
  for (const name of ['ja', 'Japanese', '日本語']) expect(await run(`language ${name}`)).toBe('言語を日本語にしました。')
  expect(await run('language klingon')).toContain('klingon')
  expect(await run('language')).toContain('言語：日本語')
})

test('the person picks how the pet speaks to them, in the settings or by a command', async ($, on) => {
  mock.clock(on)
  mock.store(on, { settings: { language: 'pl', gender: 'xx' } })
  const run = async (args: string) =>
    (await $.command.run({ command: 'sidelings', args, origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } }))?.text
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  const labels = async () => Promise.all(['he', 'she', 'any'].map(async one => (await ui.find({ key: `gender-${one}` }))?.props.label))
  expect(await labels()).toEqual(['on', 'ona', '✓ bez płci'])
  await ui.press({ key: 'gender-she' })
  expect(await labels()).toEqual(['on', '✓ ona', 'bez płci'])
  expect(await run('gender')).toContain('Forma: ona.')
  expect(await run('gender he')).toBe('Forma: on.')
  expect(await labels()).toEqual(['✓ on', 'ona', 'bez płci'])
  expect(await run('gender robot')).toContain('she (ona)')
  await ui.unmount()
})

const SAVED = {
  use: { since: 1, days: { '2026-12-14': { messages: 3, tokens: 500, ms: 9000 } } },
  together: { rabbit: 60_000 },
  bowl: { tokens: 50_000, days: {} },
  pets: { rabbit: 1 },
  settings: { language: 'en' },
  growth: { level: 5, exp: 700, hasNews: true, unseen: 'owl' },
}

type Test = Parameters<Extract<Parameters<typeof test>[1], (...args: never[]) => unknown>>

/** A store that keeps what it is given and answers what is in it; a refusing one throws at a delete. */
const toasts: string[] = []

function start(on: Test[1], isRefusing = false) {
  toasts.length = 0
  mock.clock(on)
  const entries = new Map<string, unknown>(Object.entries(SAVED))
  on('store.get', (_, e) => ({ value: entries.get(e.key), version: entries.has(e.key) ? 1 : 0 }))
  on('store.set', (_, e) => {
    entries.set(e.key, e.value)
    return { value: { isSet: true, version: 1 } }
  })
  on('ui.toast', (_, e) => {
    toasts.push(String(e.text))
    return { value: undefined }
  })
  on('store.delete', (_, e) => {
    if (isRefusing) throw new Error('refused')
    entries.delete(e.key)
    return { value: undefined }
  })
  return (key: string) => entries.get(key)
}

for (const surface of ['terminal', 'desktop', 'vscode'] as const) {
  test(`the use is cleared at the second click, and nothing else, on ${surface}`, async ($, on) => {
    const saved = start(on)
    const ui = await $.ui.mount({ ...PANE, surface })
    const label = async (key: string) => (await ui.find({ key }))?.props.label
    expect(await label('clear-use')).toBe('clear feeding and messages')
    await ui.press({ key: 'clear-use' })
    expect(await label('clear-use')).toBe('sure? click again')
    expect(saved('use')).toEqual(SAVED.use)
    await ui.press({ key: 'clear-use' })
    expect(await label('clear-use')).toBe('clear feeding and messages')
    expect(saved('use')).toBeUndefined()
    for (const key of ['together', 'bowl', 'pets', 'settings'] as const) expect(saved(key)).toEqual(SAVED[key])
    await ui.unmount()
  })
}

for (const surface of ['terminal', 'desktop', 'vscode'] as const) {
  test(`the time with the pets is cleared by itself, on ${surface}`, async ($, on) => {
    const saved = start(on)
    const ui = await $.ui.mount({ ...PANE, surface })
    const label = async (key: string) => (await ui.find({ key }))?.props.label
    await ui.press({ key: 'clear-together' })
    expect(await label('clear-together')).toBe('sure? click again')
    await ui.press({ key: 'clear-together' })
    expect(saved('together')).toBeUndefined()
    for (const key of ['use', 'bowl', 'pets', 'settings'] as const) expect(saved(key)).toEqual(SAVED[key])
    await ui.unmount()
  })
}

for (const surface of ['terminal', 'desktop', 'vscode'] as const) {
  test(`another button takes the question over, on ${surface}`, async ($, on) => {
    const saved = start(on)
    const ui = await $.ui.mount({ ...PANE, surface })
    const label = async (key: string) => (await ui.find({ key }))?.props.label
    await ui.press({ key: 'clear-use' })
    await ui.press({ key: 'clear-together' })
    expect([saved('use'), saved('together')]).toEqual([SAVED.use, SAVED.together])
    expect([await label('clear-use'), await label('clear-together')]).toEqual(['clear feeding and messages', 'sure? click again'])
    await ui.unmount()
  })
}

for (const surface of ['terminal', 'desktop', 'vscode'] as const) {
  test(`settings opened again ask anew, on ${surface}`, async ($, on) => {
    start(on)
    on('ui.open', () => ({ value: { isPlaced: true } }) as const)
    const ui = await $.ui.mount({ ...PANE, surface })
    const label = async (key: string) => (await ui.find({ key }))?.props.label
    await ui.press({ key: 'clear-use' })
    await $.command.run({ command: 'sidelings', args: 'settings', origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } })
    expect(await label('clear-use')).toBe('clear feeding and messages')
    await ui.unmount()
  })
}

for (const surface of ['terminal', 'desktop', 'vscode'] as const) {
  test(`a store that refuses the clearing does not break the settings, on ${surface}`, async ($, on) => {
    const saved = start(on, true)
    const ui = await $.ui.mount({ ...PANE, surface })
    const label = async (key: string) => (await ui.find({ key }))?.props.label
    await ui.press({ key: 'clear-use' })
    await ui.press({ key: 'clear-use' })
    expect(await label('clear-use')).toBe('clear feeding and messages')
    expect(saved('use')).toEqual(SAVED.use)
    await ui.unmount()
  })
}

const LIST = { plugin: 'sidelings', component: 'Pane', requestId: 'pets', props: { title: 'Pets', isFocused: true, bodyColumns: 100, placement: 'full', scroll: { offset: 0, bodyRows: 40 }, view: {} } } as const
const BESIDE = { plugin: 'sidelings', component: 'BesidePrompt', surface: 'terminal', props: { maxColumns: 40, floatRows: 8, floatColumns: 40, isWorking: false, view: {} } } as const

for (const surface of ['terminal', 'desktop', 'vscode'] as const) {
  test(`starting over asks, and then leaves two eggs and all that is no pet, on ${surface}`, async ($, on) => {
    const saved = start(on)
    await $.command.run({ command: 'sidelings', args: 'language en', origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } })
    const ui = await $.ui.mount({ ...PANE, surface })
    const label = async () => (await ui.find({ key: 'clear-all' }))?.props.label
    const { clear, startOverSure } = wordsIn('en')
    expect(await label()).toBe(clear.all)
    await ui.press({ key: 'clear-all' })
    expect([await label(), saved('growth'), saved('pets')]).toEqual([startOverSure, SAVED.growth, SAVED.pets])
    await ui.press({ key: 'clear-all' })
    expect([await label(), saved('growth'), saved('pets')]).toEqual([clear.all, { level: 1, exp: 0 }, undefined])
    // As at the first start, it is told where the egg is.
    expect(toasts).toEqual([wordsIn('en').eggFirst])
    for (const key of ['use', 'together', 'bowl'] as const) expect(saved(key)).toEqual(SAVED[key])
    expect(saved('settings')).toMatchObject({ language: 'en', isHidden: false, isAsleep: false })
    expect((saved('settings') as { pet?: string }).pet).toBeUndefined()
    await ui.unmount()

    const list = await $.ui.mount({ ...LIST, surface })
    expect((await list.findAll({ type: 'Box' })).map(({ key }) => key).filter(key => key?.startsWith('tile-'))).toEqual(['tile-egg-0', 'tile-egg-1'])
    await list.unmount()
    const beside = await $.ui.mount(BESIDE)
    expect(await beside.find({ type: 'Client' })).toBeUndefined()
    await beside.unmount()
  })
}

test('starting over that fails half way gives no eggs away', async ($, on) => {
  const saved = start(on, true)
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: 'clear-all' })
  await ui.press({ key: 'clear-all' })
  // The level is never under the number of pets, so a start over cut short gives no eggs.
  expect([saved('growth'), saved('pets'), toasts]).toEqual([{ level: 1, exp: 0 }, SAVED.pets, []])
  await ui.unmount()
  const list = await $.ui.mount({ ...LIST, surface: 'terminal' })
  expect((await list.findAll({ type: 'Box' })).filter(({ key }) => key?.startsWith('tile-egg'))).toEqual([])
  await list.unmount()
})
