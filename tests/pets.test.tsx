import { expect, mock, test } from 'claude-code/testing'

import { CREATURES } from '../src/creatures/catalog'
import dragon from '../src/creatures/catalog/dragon'
import { MOST_STARS, statsOf } from '../src/pet/nature'
import { drawStillPicture } from '../src/ui/panel/card-art'
import { drawPetsPane } from '../src/ui/panes/pets'
import { STAR } from '../src/ui/styles/terminal'
import { COLOURS } from '../src/ui/styles/theme'
import { drawStill } from '../src/ui/terminal/card-art'
import { wordsIn } from '../src/words'
import type { Creature } from '../src/creatures/model/creature'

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
  // Each choice draws the whole list again, so some stand for all, in two tests.
  for (const first of [0, 4]) {
    test(`every creature can be chosen from the list, or none, on ${surface}, from the ${first + 1}. on`, async ($, on) => {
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
      for (const id of ids.filter((_, index) => index % 8 === first)) {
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

test('the creatures are met as the session starts, and keep the day they were met', async ($, on) => {
  const clock = mock.clock(on)
  mock.store(on)
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.register', () => ({ value: { command: 'sidelings' } }))
  const start = () => $.session.start({ cwd: '/work', surface: 'terminal', isInteractive: true })
  const told = async () => {
    const ui = await $.ui.mount({ ...PANE, requestId: 'stats', surface: 'terminal' })
    const label = await ui.find({ type: 'Text', text: 'Yours since' })
    const day = (await ui.findAll({ type: 'Text', text: /^\d+ \w+ \d{4}$/ }))[0]?.text
    await ui.unmount()
    return label && day
  }
  expect(await told()).toBeUndefined()
  await start()
  const day = await told()
  expect(day).toMatch(/^\d+ \w{3,4} \d{4}$/)
  await clock.advance(3 * 24 * 60 * 60_000)
  await start()
  expect(await told()).toBe(day)
})

test('new creatures join those a person has, whose days stay', async ($, on) => {
  // Mid-month, noon: the same day in every zone.
  const [old, today] = [Date.UTC(2026, 5, 10, 12), Date.UTC(2026, 11, 16, 12)]
  mock.clock(on, { now: today })
  mock.store(on, { pets: { rabbit: old } })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('command.register', () => ({ value: { command: 'sidelings' } }))
  await $.session.start({ cwd: '/work', surface: 'terminal', isInteractive: true })
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  const tiles = (await ui.findAll({ type: 'Button' })).filter(({ key }) => key?.startsWith('pet-'))
  const days = (await ui.findAll({ type: 'Text', text: /^\d+ \w+ \d{4}$/ })).map(({ text }) => text)
  // The older first, then the rest as met today, one tile each.
  const ids = Object.keys(CREATURES)
  expect(tiles.map(({ key }) => key).sort()).toEqual(ids.map(id => `pet-${id}`).sort())
  expect(tiles[0]?.key).toBe('pet-rabbit')
  expect(days).toEqual([wordsIn('en').day(old), ...ids.slice(1).map(() => wordsIn('en').day(today))])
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
  expect(tile?.text.split(STAR[0])).toHaveLength(MOST_STARS + 1)
  for (const { name, percent } of statsOf(dragon.nature, wordsIn('en'))) {
    expect(tile?.text).toContain(name)
    expect(tile?.text).toContain(`${percent}%`)
  }
  const gold = (await ui.findAll({ type: 'Text', text: STAR[0] })).filter(({ props }) => props.color === COLOURS.star)
  expect(gold).toHaveLength(Object.values(CREATURES).reduce((sum, { rarity }) => sum + rarity, 0))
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
