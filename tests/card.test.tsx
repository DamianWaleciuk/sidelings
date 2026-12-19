import { expect, mock } from 'claude-code/testing'

import { CREATURES } from '../src/creatures/catalog'
import beaver from '../src/creatures/catalog/beaver'
import rabbit from '../src/creatures/catalog/rabbit'
import wolfit from '../src/creatures/catalog/wolfit'
import { CELL_WIDTH, paintSolid } from '../src/creatures/model/paint'
import { STATS } from '../src/creatures/model/nature'
import { wordsIn } from '../src/words'
import { LANGUAGE_CODES } from '../src/language'
import { columnsOf } from '../src/text-width'
import { drawFacts, portraitColumns } from '../src/ui/panel/card-art'
import { scaleIn } from '../src/ui/grid'
import { spacingIn } from '../src/ui/panes/card'
import { CARD, PANE_ROWS } from '../src/ui/styles/panes'
import { TIERS } from '../src/ui/styles/theme'
import { test } from './kit'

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
    expect(await ui.find({ type: 'Text', text: character })).toBeDefined()
    // The panel draws the stars, the pet and all the words as pictures.
    if (surface === 'vscode') {
      const pictures = await ui.findAll({ type: 'Svg' })
      expect(pictures).toHaveLength(4)
      for (const text of texts.slice(1)) expect(`${pictures[2]?.props.alt}\n${pictures[3]?.props.alt}`).toContain(text)
      expect(pictures[0]?.props.alt).toBe('★')
      expect(String(pictures[0]?.props.source).match(/<polygon/g)).toHaveLength(rabbit.rarity)
      expect(pictures[0]?.props.source).toContain(TIERS[rabbit.rarity])
    } else {
      for (const text of texts) expect(await ui.find({ type: 'Text', text })).toBeDefined()
    }
    if (surface === 'desktop') expect((await ui.findAll({ type: 'Svg' })).map(({ props }) => props.alt).slice(0, 2)).toEqual(['★', 'rabbit'])
    if (surface === 'terminal' || surface === 'mobile') {
      const lit = (await ui.findAll({ type: 'Text' })).filter(({ props }) => props.color === TIERS[rabbit.rarity])
      // Two lines for each star it has.
      expect(lit).toHaveLength(2 * rabbit.rarity)
    }
    if (surface === 'terminal') expect(await ui.find({ type: 'Client', key: 'pet' })).toBeDefined()
    await ui.unmount()
  })
}

test('in the panel the frame of a card is no wider than the panel, with what the editor adds to it', async ($, on) => {
  mock.clock(on)
  mock.store(on, { pets: { rabbit: 1 } })
  for (const requestId of ['stats', 'profile']) {
    for (const bodyColumns of [40, 70, 100]) {
      const ui = await $.ui.mount({ ...PANE, requestId, surface: 'vscode', props: { ...PANE.props, bodyColumns } })
      const frame = (await ui.findAll({ type: 'Box' })).find(({ props }) => props.borderStyle === 'round')?.props
      // The editor puts the border and the padding around the width it is told.
      const width = Number(frame?.width) + 2 * (1 + Number(frame?.paddingX))
      expect([requestId, bodyColumns, width > 0, width <= bodyColumns]).toEqual([requestId, bodyColumns, true, true])
      await ui.unmount()
    }
  }
})

test('a lower window takes the room from between the stats first, then from between the parts', () => {
  expect([PANE_ROWS.card, PANE_ROWS.card - 1, 31].map(spacingIn)).toEqual([
    { parts: 1, stats: 1 },
    { parts: 1, stats: 0 },
    { parts: 0, stats: 0 },
  ])
})

test('the card is as wide as its tastes ask for, and its bars with it', async ($, on) => {
  mock.clock(on)
  mock.store(on, { pets: { rabbit: 1 } })
  for (const [bodyColumns, cells, scale] of [[200, 41, 2], [80, 41, 2], [40, 15, 1]] as const) {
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
  expect((await $.command.run(command('stats')))?.text).toBe('Meet your Rabbit.')
  expect(asked).toEqual([['stats', 'full', PANE_ROWS.card]])
  isPlaced = false
  const told = (await $.command.run(command('stat')))?.text
  for (const part of ['Debugger', '25%', 'cake']) expect(told).toContain(part)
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
    const { stats, facts, you, level } = wordsIn(code)
    const names = [...Object.values(stats), ...Object.values(facts), ...Object.values(you), level('99')]
    expect(names.filter(name => columnsOf(name) > 13)).toEqual([])
  }
})

test('the picture is as large as the window leaves room for', async ($, on) => {
  mock.clock(on)
  mock.store(on, { pets: { rabbit: 1 } })
  for (const [bodyRows, scale] of [[50, 2], [PANE_ROWS.card, 2], [30, 2], [24, 1]] as const) {
    const ui = await $.ui.mount({ ...PANE, surface: 'terminal', props: { ...PANE.props, scroll: { offset: 0, bodyRows } } })
    expect((await ui.find({ key: 'pet' }))?.props.width).toBe((rabbit.width / CELL_WIDTH) * scale)
    await ui.unmount()
  }
})

test('in the panel the pet is as high as its tastes, also where they take more lines', () => {
  const short = [['Likes', 'cake'], ['Hobby', 'naps']] as const
  const long = [...short, ['Dislikes', 'being rushed by everybody and everything, all day and every day']] as const
  for (const facts of [short, long]) {
    const height = Number(/viewBox="0 0 \d+ (\d+)"/.exec(drawFacts(facts, 44))?.[1])
    // The row above the pet is free, for a hop.
    expect(Math.round((portraitColumns(rabbit, facts, 44) * 7 * (rabbit.height - 4)) / rabbit.width)).toBe(height)
  }
})

test('a larger pet is drawn in solid blocks, a line for every two rows of dots', () => {
  const colours = { O: '#111111', P: '#222222' }
  expect(paintSolid(['O.OP', 'OO.O'], colours)).toEqual([
    [
      { text: '█▄▀', color: '#111111' },
      { text: '▀', color: '#222222', background: '#111111' },
    ],
  ])
  expect([0.5, 1.9, 2, 3.9, 4].map(scaleIn)).toEqual([1, 1, 2, 2, 4])
})

test('the largest pet is no wider than its card', async ($, on) => {
  mock.clock(on)
  mock.store(on, { settings: { pet: 'beaver' }, pets: { beaver: 1 } })
  const cells = beaver.width / CELL_WIDTH
  expect(cells).toBe(Math.max(...Object.values(CREATURES).map(({ width }) => width / CELL_WIDTH)))
  for (const bodyColumns of [100, 40]) {
    const ui = await $.ui.mount({ ...PANE, surface: 'terminal', props: { ...PANE.props, bodyColumns } })
    const width = Number((await ui.find({ type: 'Client', key: 'pet' }))?.props.width)
    // The card is 70 columns at most, with its frame and the room inside it.
    expect([bodyColumns, width > 0, width % cells, width <= Math.min(bodyColumns, 70) - 6]).toEqual([bodyColumns, true, 0, true])
    await ui.unmount()
  }
})

test('the tallest pet fits its card, in a full window and a narrow one', async ($, on) => {
  mock.clock(on)
  mock.store(on, { settings: { pet: 'wolfit' }, pets: { wolfit: 1 } })
  const tallest = Math.max(...Object.values(CREATURES).map(({ height }) => height))
  expect(wolfit.height).toBe(tallest)
  for (const [bodyColumns, most] of [[100, CARD.pictureRows.most], [40, CARD.pictureRows.stacked]] as const) {
    const ui = await $.ui.mount({ ...PANE, surface: 'terminal', props: { ...PANE.props, bodyColumns } })
    const pet = (await ui.find({ type: 'Client', key: 'pet' }))?.props
    const [width, height] = [Number(pet?.width), Number(pet?.height)]
    expect([bodyColumns, height > 0, height <= most, width <= Math.min(bodyColumns, 70) - 6]).toEqual([bodyColumns, true, true, true])
    await ui.unmount()
  }
})
