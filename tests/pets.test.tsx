import { expect, mock } from 'claude-code/testing'

import { CREATURES } from '../src/creatures/catalog'
import dragon from '../src/creatures/catalog/dragon'
import { statsOf } from '../src/pet/nature'
import { drawStillPicture } from '../src/ui/panel/card-art'
import { drawPetsPane } from '../src/ui/panes/pets'
import { STAR } from '../src/ui/styles/terminal'
import { TIERS } from '../src/ui/styles/theme'
import { drawStill } from '../src/ui/terminal/card-art'
import { wordsIn } from '../src/words'
import type { Creature } from '../src/creatures/model/creature'
import { test } from './kit'

const PANE = {
  plugin: 'sidelings',
  component: 'Pane',
  requestId: 'pets',
  props: { title: 'Pets', isFocused: true, bodyColumns: 100, placement: 'full', scroll: { offset: 0, bodyRows: 40 }, view: {} },
} as const
const BESIDE = {
  plugin: 'sidelings',
  component: 'BesidePrompt',
  surface: 'terminal',
  props: { maxColumns: 40, floatRows: 8, floatColumns: 40, isWorking: false, view: {} },
} as const
const BAND = {
  plugin: 'sidelings',
  component: 'AbovePrompt',
  surface: 'vscode',
  props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 20, bodyColumns: 80, scroll: { offset: 0, bodyRows: 20 }, view: {} },
} as const
const PETS = Object.fromEntries(Object.keys(CREATURES).map((id, index) => [id, Date.UTC(2026, 11, 1 + index, 12)]))
const command = (args: string) =>
  ({ command: 'sidelings', args, origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } }) as const

for (const surface of ['terminal', 'desktop', 'vscode', 'mobile'] as const) {
  test(`every creature is on the list to be chosen, or none, on ${surface}`, async ($, on) => {
    mock.clock(on)
    mock.store(on, { pets: PETS })
    on('ui.close', () => ({ value: undefined }))
    on('ui.panes', () => ({ value: [] }))
    const toasts: string[] = []
    on('ui.toast', (_, e) => {
      toasts.push(String(e.text))
      return { value: undefined }
    })
    const ui = await $.ui.mount({ ...PANE, surface })
    const label = async (key: string) => String((await ui.find({ key }))?.props.label)
    expect(await label('pet-rabbit')).toBe('✓ chosen')
    const ids = Object.keys(CREATURES)
    const buttons = (await ui.findAll({ type: 'Button' })).map(({ key }) => key)
    expect(ids.filter(id => !buttons.includes(`pet-${id}`))).toEqual([])
    // Each choice draws the whole list again, so the ends of it stand for all.
    for (const id of [ids[0]!, ids.at(-1)!]) {
      await ui.press({ key: `pet-${id}` })
      expect(await label(`pet-${id}`)).toBe('✓ chosen')
    }
    await ui.press({ key: 'hide' })
    expect(await label('hide')).toBe("✓ Don't show a sideling")
    expect(await label('pet-rabbit')).toBe('choose')
    // Nothing is left to click, so the way back is told.
    expect(toasts.join()).toContain('/sidelings pets')
    await ui.unmount()
  })
}

test('a hidden pet is nowhere, says nothing and asks no model, until one is chosen again', async ($, on) => {
  mock.clock(on)
  mock.store(on, { pets: PETS, bowl: { tokens: 1_000_000, days: {} } })
  let calls = 0
  on('model.complete', () => {
    calls += 1
    return { deny: 'not in this test' }
  })
  on('tool.call', () => ({ result: 'boom', isError: true }))
  const beside = await $.ui.mount(BESIDE)
  const band = await $.ui.mount(BAND)
  expect((await $.command.run(command('pets hide')))?.text).toContain('/sidelings pets')
  expect(await beside.find({ type: 'Client' })).toBeUndefined()
  expect(await band.find({ type: 'Svg' })).toBeUndefined()
  await $.tool.call({ tool: 'Bash', command: 'false' })
  expect(calls).toBe(0)

  expect((await $.command.run(command('pets dragonfly')))?.text).toContain('You have no dragonfly')
  expect((await $.command.run(command('pets rabbit')))?.text).toBe('Your Rabbit is here.')
  expect(await beside.find({ key: 'pet' })).toBeDefined()
  expect(await beside.find({ key: 'bubble' })).toBeDefined()
  expect(await band.find({ key: 'pets' })).toBeDefined()
  await beside.unmount()
  await band.unmount()
})

test('a person with pets keeps them and their days, and nobody is given away as the session starts', async ($, on) => {
  // Mid-month, noon: the same day in every zone.
  const [first, second] = [Date.UTC(2026, 5, 10, 12), Date.UTC(2026, 6, 11, 12)]
  const pets = { goose: second, rabbit: first }
  const entries = new Map<string, unknown>([['pets', pets]])
  mock.clock(on, { now: Date.UTC(2026, 11, 16, 12) })
  on('store.get', (_, e) => ({ value: entries.get(e.key), version: entries.has(e.key) ? 1 : 0 }))
  on('store.set', (_, e) => {
    entries.set(e.key, e.value)
    return { value: { isSet: true, version: 1 } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.register', () => ({ value: { command: 'sidelings' } }))
  await $.session.start({ cwd: '/work', surface: 'terminal', isInteractive: true })
  expect([entries.get('pets'), entries.get('growth')]).toEqual([pets, { level: 2, exp: 0 }])
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  const tiles = (await ui.findAll({ type: 'Button' })).filter(({ key }) => key?.startsWith('pet-'))
  const days = (await ui.findAll({ type: 'Text', text: /^\d+ \w+ \d{4}$/ })).map(({ text }) => text)
  // The older first.
  expect(tiles.map(({ key }) => key)).toEqual(['pet-rabbit', 'pet-goose'])
  expect(days).toEqual([first, second].map(wordsIn('en').day))
  await ui.unmount()
})

test('the creatures scroll and the buttons stay', async ($, on) => {
  mock.clock(on)
  mock.store(on, { pets: PETS })
  on('ui.close', () => ({ value: undefined }))
  on('ui.panes', () => ({ value: [] }))
  const scrolled = async (props: Record<string, unknown>) => {
    const ui = await $.ui.mount({ ...PANE, surface: 'terminal', props: { ...PANE.props, ...props } })
    const boxes = (await ui.findAll({ type: 'Box' })).filter(box => box.props.overflowY === 'scroll')
    return { ui, boxes }
  }
  const full = await scrolled({ scroll: { offset: 0, bodyRows: 10 } })
  expect(full.boxes).toHaveLength(1)
  // What the box holds is as it is drawn: the buttons to choose a creature, but not those to hide it or to close the list.
  const shown = (await full.ui.find({ key: 'creatures' }))?.text ?? ''
  expect(shown).toContain('chosen')
  expect(shown).not.toMatch(/show a sideling|close/i)
  expect(await full.ui.find({ key: 'hide' })).toBeDefined()
  expect(await full.ui.find({ key: 'close' })).toBeDefined()
  // The title is outside the scrolling box, and a tile keeps its pet on the floor of it.
  expect(shown).not.toContain(wordsIn('en').yourPets)
  expect(await full.ui.find({ text: wordsIn('en').yourPets })).toBeDefined()
  expect((await full.ui.find({ key: 'tile-rabbit' }))?.props.justifyContent).toBe('flex-end')
  await full.ui.unmount()

  const inline = await scrolled({ placement: 'inline' })
  expect(inline.boxes).toHaveLength(0)
  await inline.ui.unmount()
})

test('a tile has the large stars and the stats of the card, and its button in the middle', async ($, on) => {
  mock.clock(on)
  mock.store(on, { pets: PETS })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  const tile = await ui.find({ key: 'tile-dragon' })
  expect(tile?.text).toContain('Dragon')
  expect(tile?.text.split(STAR[0])).toHaveLength(dragon.rarity + 1)
  for (const { name, percent } of statsOf(dragon.nature, wordsIn('en'))) {
    expect(tile?.text).toContain(name)
    expect(tile?.text).toContain(`${percent}%`)
  }
  // Only those it has, each in the colour of so many.
  const colours = (await ui.findAll({ type: 'Text', text: STAR[0] })).map(({ props }) => props.color)
  const wanted = Object.values(CREATURES).flatMap(({ rarity }) => Array.from({ length: rarity }, () => TIERS[rarity]))
  expect(colours.sort()).toEqual(wanted.sort())
  const rows = (await ui.findAll({ type: 'Box' })).filter(({ text, props }) => /^(✓ chosen|choose)$/.test(text.trim()) && props.justifyContent === 'center')
  expect(rows).toHaveLength(Object.keys(CREATURES).length)
  await ui.unmount()
})

test('the list draws one still picture of every creature, and builds the animations of none', () => {
  const built: string[] = []
  const stills: string[] = []
  // The real ones, telling when they are asked for their frames.
  const owned = Object.values(CREATURES).map(creature => {
    const watched = Object.defineProperties({}, Object.getOwnPropertyDescriptors(creature)) as Creature
    for (const key of ['still', 'animations', 'acts', 'idles', 'stride', 'burst'] as const) {
      Object.defineProperty(watched, key, {
        get: () => {
          ;(key === 'still' ? stills : built).push(creature.id)
          return creature[key]
        },
      })
    }
    return { creature: watched, since: 0 }
  })
  const elements = { Box: 'Box', Text: 'Text', Button: 'Button', Svg: 'Svg' } as never
  const nothing = async () => undefined
  for (const portrait of [drawStill(elements), drawStillPicture(elements)]) {
    const row = () => 'row' as never
    drawPetsPane(elements, { owned, words: wordsIn('en'), chosen: 'rabbit', portrait, stars: row, stats: () => row, columns: 100, choose: nothing, hide: nothing, close: nothing })
  }
  expect(built).toEqual([])
  expect(stills).toEqual([...Object.keys(CREATURES), ...Object.keys(CREATURES)])
  // It is the pose that idling starts with.
  expect(Object.values(CREATURES).filter(({ still, animations }) => still.join() !== animations.idle[0].grid.join()).map(({ id }) => id)).toEqual([])
})

test('in the desktop app nothing is drawn in braille or blocks, as its font has none', async ($, on) => {
  mock.clock(on)
  mock.store(on, { pets: PETS, growth: { level: 30, exp: 0 } })
  for (const requestId of ['pets', 'stats', 'feed', 'profile']) {
    const ui = await $.ui.mount({ ...PANE, surface: 'desktop', requestId })
    expect([requestId, (await ui.findAll({ type: 'Text' })).map(({ text }) => text).join('').match(/[\u2580-\u259f\u2801-\u28ff]/g)]).toEqual([requestId, null])
    // And none of it brings the catalog along, which the app does not always load in time.
    expect(await ui.find({ type: 'Client' })).toBeUndefined()
    await ui.unmount()
  }
})

test('in the desktop app the bubble has the frame of the app, with room for wider letters', async ($, on) => {
  mock.clock(on)
  mock.store(on, { pets: PETS })
  const ui = await $.ui.mount({ ...BESIDE, surface: 'desktop', props: { ...BESIDE.props, floatRows: 20, floatColumns: 60 } })
  await $.command.run(command('pets rabbit'))
  await $.command.run(command('pets dragon'))
  const bubble = await ui.find({ type: 'Client', key: 'bubble' })
  const props = bubble?.props.props as { width: number; isBoxed?: boolean }
  expect([props.isBoxed, Number(bubble?.props.width) > props.width]).toEqual([true, true])
  const drawn = JSON.stringify(await ui.drawn({ in: 'bubble' }))
  // What is behind it must not show through.
  expect(drawn).toContain('"backgroundColor":"#16161c"')
  expect([drawn.includes('"borderStyle":"round"'), /[╭╮╰╯│]/.test(drawn)]).toEqual([true, false])
  await ui.unmount()
})
