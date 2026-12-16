import { expect, mock, test } from 'claude-code/testing'

import { PERSONALITIES } from '../src/personalities'

const PANE = {
  plugin: 'sidelings',
  component: 'Pane',
  requestId: 'settings',
  props: { title: 'Settings', isFocused: true, bodyColumns: 100, placement: 'inline', scroll: { offset: 0, bodyRows: 14 }, view: {} },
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
    await ui.unmount()
  })
}
