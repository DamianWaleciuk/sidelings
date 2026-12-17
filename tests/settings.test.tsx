import { expect, mock, test } from 'claude-code/testing'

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
    expect([await shows('Language'), await shows(/In the bowl: 50,000 tokens/)]).toEqual([true, true])

    await ui.press({ key: 'language-pl' })
    expect([await label('language-en'), await label('language-pl'), await label('close')]).toEqual(['English', '✓ Polski', 'zamknij'])
    expect([await shows('Język'), await shows(/W misce: 50\s000 tokenów/)]).toEqual([true, true])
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
