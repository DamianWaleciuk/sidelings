import { expect, mock, test } from 'claude-code/testing'

import { PERSONALITIES } from '../src/personalities'

const PANE = {
  plugin: 'sidelings',
  component: 'Pane',
  requestId: 'settings',
  props: { title: 'Settings', isFocused: true, bodyColumns: 100, placement: 'inline', scroll: { offset: 0, bodyRows: 16 }, view: {} },
} as const

for (const surface of ['terminal', 'desktop', 'vscode'] as const) {
  test(`a personality is described, picked and reset in the settings, on ${surface}`, async ($, on) => {
    mock.clock(on)
    mock.store(on, { bowl: { tokens: 50_000, days: {} } })
    const ui = await $.ui.mount({ ...PANE, surface })
    const shows = async (text: string | RegExp) => (await ui.find({ type: 'Text', text })) !== undefined
    expect(await shows(PERSONALITIES.lazy.character)).toBe(true)
    expect(await shows(/In the bowl: 50,000 tokens/)).toBe(true)

    await ui.input({ key: 'personality-own', text: ' a grumpy pirate ' })
    expect(await shows('a grumpy pirate')).toBe(true)
    // Nothing typed changes nothing.
    await ui.input({ key: 'personality-own', text: ' ' })
    expect(await shows('a grumpy pirate')).toBe(true)

    await ui.press({ key: 'personality-reset' })
    expect(await shows(PERSONALITIES.lazy.character)).toBe(true)

    const label = async (code: string) => (await ui.find({ key: `language-${code}` }))?.props.label
    expect([await label('en'), await label('pl')]).toEqual(['✓ English', 'Polski'])
    await ui.press({ key: 'language-pl' })
    expect([await label('en'), await label('pl')]).toEqual(['English', '✓ Polski'])
    await ui.unmount()
  })
}

test('a language is chosen by code or name, and an unknown one is refused', async ($, on) => {
  mock.clock(on)
  mock.store(on, { settings: { language: 'xx' } })
  const run = async (args: string) =>
    (await $.command.run({ command: 'sidelings', args, origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } }))?.text
  expect(await run('language')).toContain('speaks English')
  for (const name of ['ja', 'Japanese', '日本語']) expect(await run(`language ${name}`)).toBe('Your pet speaks 日本語 now.')
  expect(await run('language klingon')).toContain('does not speak klingon')
  expect(await run('language')).toContain('speaks 日本語')
})
