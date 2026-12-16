import { expect, mock, test } from 'claude-code/testing'

import rabbit from '../src/creatures/catalog/rabbit'
import { CELL_WIDTH } from '../src/creatures/model/paint'
import { STATS } from '../src/creatures/model/nature'
import { wordsIn } from '../src/words'
import { LANGUAGE_CODES } from '../src/language'
import { columnsOf } from '../src/text-width'
import { CARD_ROWS, spacingIn } from '../src/ui/panes/card'

const PANE = {
  plugin: 'sidelings',
  component: 'Pane',
  requestId: 'stats',
  props: { title: 'Stats', isFocused: true, bodyColumns: 100, placement: 'full', scroll: { offset: 0, bodyRows: 40 }, view: {} },
} as const
const command = (args: string) =>
  ({ command: 'sidelings', args, origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } }) as const

for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
  test(`the card has the name, the picture, the stats and the tastes, on ${surface}`, async ($, on) => {
    mock.clock(on)
    mock.store(on, { pets: { rabbit: new Date(2026, 11, 16, 12).getTime() } })
    const ui = await $.ui.mount({ ...PANE, surface })
    const { stats, favourite } = rabbit.nature
    const { hobby, character } = rabbit.about.en
    const texts = ['RABBIT', ...Object.values(wordsIn('en').stats), ...Object.values(stats).map(percent => `${percent}%`), hobby, favourite, '16 Dec 2026']
    // Its character is under the picture, broken into lines.
    const words = (await ui.findAll({ type: 'Text' })).map(({ text }) => text).join(' ')
    expect(words).toContain(character)
    // The panel draws the stars, the pet and all the words as pictures.
    if (surface === 'vscode') {
      const pictures = await ui.findAll({ type: 'Svg' })
      expect(pictures).toHaveLength(3)
      for (const text of texts.slice(1)) expect(String(pictures[2]?.props.alt)).toContain(text)
      expect(pictures[0]?.props.alt).toBe('★☆☆☆☆')
      expect(String(pictures[0]?.props.source).split('#ffd75e')).toHaveLength(1 + rabbit.rarity)
    } else {
      for (const text of texts) expect(await ui.find({ type: 'Text', text })).toBeDefined()
      const lit = (await ui.findAll({ type: 'Text' })).filter(({ props }) => props.color === '#ffd75e')
      // Two lines for each star it has.
      expect(lit).toHaveLength(2 * rabbit.rarity)
    }
    if (surface === 'terminal') expect(await ui.find({ type: 'Client', key: 'pet' })).toBeDefined()
    await ui.unmount()
  })
}

test('a lower window takes the room from between the stats first, then from between the parts', () => {
  expect([CARD_ROWS, CARD_ROWS - 1, 24].map(spacingIn)).toEqual([
    { parts: 1, stats: 1 },
    { parts: 1, stats: 0 },
    { parts: 0, stats: 0 },
  ])
})

test('the picture is on the left half and the bars across the right one, or under it on a narrow card', async ($, on) => {
  mock.clock(on)
  mock.store(on, { pets: { rabbit: 1 } })
  for (const [bodyColumns, cells, scale] of [[100, 25, 3], [80, 17, 3], [40, 15, 1]] as const) {
    const ui = await $.ui.mount({ ...PANE, surface: 'terminal', props: { ...PANE.props, bodyColumns } })
    const bars = (await ui.findAll({ type: 'Text', text: /^▆+$/ })).map(({ text }) => text.length)
    expect((await ui.find({ key: 'pet' }))?.props.width).toBe((rabbit.width / CELL_WIDTH) * scale)
    // Each stat is a part done and a part left.
    expect(bars.reduce((sum, length) => sum + length, 0)).toBe(STATS.length * cells)
    await ui.unmount()
  }
})

test('the card asks for the whole window, and is told in words where it has no room', async ($, on) => {
  mock.clock(on)
  mock.store(on)
  let isPlaced = true
  const asked: unknown[] = []
  on('ui.open', (_, e) => {
    asked.push([e.id, e.placement, e.rows])
    return { value: isPlaced ? { isPlaced } : { isPlaced, reason: 'no room' } }
  })
  expect((await $.command.run(command('stats')))?.text).toBe('Meet your rabbit.')
  expect(asked).toEqual([['stats', 'full', CARD_ROWS]])
  isPlaced = false
  const told = (await $.command.run(command('stat')))?.text
  for (const part of ['Debugger', '25%', 'The bowl is empty.']) expect(told).toContain(part)
})

test('the card is written in the language chosen, with names that leave room for the bars', async ($, on) => {
  mock.clock(on)
  mock.store(on, { settings: { language: 'pl' }, pets: { rabbit: new Date(2026, 11, 16, 12).getTime() } })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  for (const text of ['KRÓLIK', 'Odwaga', 'Lubi', 'długie czekanie', 'ocenianie miejsc do drzemki', 'ciasto', '16 gru 2026']) {
    expect(await ui.find({ type: 'Text', text })).toBeDefined()
  }
  await ui.unmount()
  for (const code of LANGUAGE_CODES) {
    const { stats, facts } = wordsIn(code)
    const names = [...Object.values(stats), ...Object.values(facts)]
    expect(names.filter(name => columnsOf(name) > 13)).toEqual([])
  }
})

test('a window as low as the card asks for holds all of it', async ($, on) => {
  mock.clock(on)
  mock.store(on, { pets: { rabbit: 1 } })
  for (const [bodyRows, scale] of [[40, 3], [CARD_ROWS, 2], [24, 2]] as const) {
    const ui = await $.ui.mount({ ...PANE, surface: 'terminal', props: { ...PANE.props, scroll: { offset: 0, bodyRows } } })
    expect((await ui.find({ key: 'pet' }))?.props.width).toBe((rabbit.width / CELL_WIDTH) * scale)
    await ui.unmount()
  }
})
