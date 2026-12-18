import { expect, mock } from 'claude-code/testing'

import { CREATURES } from '../src/creatures/catalog'
import { HATCH_MS, HOLD_MS, OPENING_MS, SPIN, hatchAt } from '../src/creatures/model/hatch-timeline'
import { linesFor } from '../src/pet/line'
import { wordsIn } from '../src/words'
import { test } from './kit'

const SURFACES = ['terminal', 'desktop', 'vscode'] as const
const FULL = { title: 'Pets', isFocused: true, bodyColumns: 100, placement: 'full', scroll: { offset: 0, bodyRows: 40 }, view: {} } as const
const pane = (requestId: string, surface: (typeof SURFACES)[number] = 'terminal') => ({ plugin: 'sidelings', component: 'Pane', requestId, surface, props: FULL }) as const
const BESIDE = { plugin: 'sidelings', component: 'BesidePrompt', surface: 'terminal', props: { maxColumns: 40, floatRows: 8, floatColumns: 40, isWorking: false, view: {} } } as const
const words = wordsIn('en')

type Test = Parameters<Extract<Parameters<typeof test>[1], (...args: never[]) => unknown>>
type Pets = Record<string, number>

const ONE_EGG = { growth: { level: 2, exp: 0 }, pets: { rabbit: 0 } }
const NEW = { growth: { level: 2, exp: 0 } }

test('the moments of hatching come in their order', () => {
  expect(OPENING_MS).toBe(6400)
  expect(Math.round(HATCH_MS)).toBe(Math.round(OPENING_MS + SPIN.reduce((sum, ms) => sum + ms, 0) + HOLD_MS))
  expect([0, 6399, 6400, 8320].map(hatchAt)).toEqual([
    { part: 'opening', ms: 0 },
    { part: 'opening', ms: 6399 },
    { part: 'spinning', ms: 0, spin: 0 },
    { part: 'spinning', ms: 1920, spin: 48 },
  ])
  const held = hatchAt(HATCH_MS - 1)
  expect([held.part, held.spin, Math.round(held.ms)]).toEqual(['holding', SPIN.length, HOLD_MS - 1])
  const shown = hatchAt(HATCH_MS)
  expect([shown.part, Math.round(shown.ms)]).toEqual(['shown', 0])
})

/** Somebody with this in the store, and the panes of Claude Code. */
function start([$, on]: Test, saved: Record<string, unknown>, { isPlaced = true, isSlow = false } = {}) {
  const clock = mock.clock(on, { now: 1_000_000 })
  const entries = new Map<string, { value: unknown; version: number }>(Object.entries(saved).map(([key, value]) => [key, { value, version: 1 }]))
  let isRefusing = false
  on('store.get', (_, e) => entries.get(e.key) ?? { value: undefined, version: 0 })
  let writes = 0
  on('store.set', async (_, e) => {
    // Each write answers a millisecond later than the one before it, so that two clicks at once come apart.
    if (isSlow) await clock.sleep(++writes)
    if (isRefusing) throw new Error('no room')
    const version = entries.get(e.key)?.version ?? 0
    if (e.ifVersion !== undefined && e.ifVersion !== version) return { value: { isSet: false, version } }
    entries.set(e.key, { value: e.value, version: version + 1 })
    return { value: { isSet: true, version: version + 1 } }
  })
  const open = new Set<string>()
  const toasts: string[] = []
  on('ui.open', (_, e) => {
    open.add(e.id)
    return { value: isPlaced ? { isPlaced } : { isPlaced, reason: 'too small' } }
  })
  on('ui.close', (_, e) => {
    open.delete(e.id)
    return { value: undefined }
  })
  on('ui.panes', () => ({ value: [] }))
  on('ui.toast', (_, e) => {
    toasts.push(String(e.text))
    return { value: undefined }
  })
  let said: string | undefined
  on('state.set', async (_, e, next) => {
    const written = await next(e)
    if (e.key === 'bubble') said = (e.value as { text: string } | null)?.text
    return written
  })
  const read = (key: string) => entries.get(key)?.value
  const pets = () => Object.keys((read('pets') ?? {}) as Pets)
  return {
    clock,
    read,
    pets,
    open,
    toasts,
    said: () => said,
    unseen: () => (read('growth') as { unseen?: string }).unseen,
    write: (key: string, value: unknown) => entries.set(key, { value, version: (entries.get(key)?.version ?? 0) + 1 }),
    refuse: (refused: boolean) => (isRefusing = refused),
    /** Opens the large egg from the list, and answers its screen. */
    openEgg: async (surface: (typeof SURFACES)[number] = 'terminal') => {
      const list = await $.ui.mount(pane('pets', surface))
      await list.press({ key: 'open-egg-0' })
      await list.unmount()
      return $.ui.mount(pane('egg', surface))
    },
    eggs: async () => {
      const list = await $.ui.mount(pane('pets'))
      const tiles = (await list.findAll({ type: 'Box' })).map(({ key }) => key).filter(key => key?.startsWith('tile-'))
      await list.unmount()
      return tiles
    },
  }
}

for (const surface of SURFACES) {
  test(`an egg lies before the pets and opens the large one, on ${surface}`, async (...args) => {
    const [$] = args
    const { open, openEgg } = start(args, ONE_EGG)
    const list = await $.ui.mount(pane('pets', surface))
    const tiles = (await list.findAll({ type: 'Box' })).map(({ key }) => key).filter(key => key?.startsWith('tile-'))
    expect(tiles).toEqual(['tile-egg-0', 'tile-rabbit'])
    const tile = await list.find({ key: 'tile-egg-0' })
    expect([tile?.text.includes(words.egg), (await list.find({ key: 'open-egg-0' }))?.props.label]).toEqual([true, words.openEgg])
    await list.unmount()
    const screen = await openEgg(surface)
    expect([...open]).toEqual(['egg'])
    expect((await screen.findAll({ type: 'Button' })).map(({ key }) => key).filter(key => key !== 'egg')).toEqual(['open-egg'])
    await screen.unmount()
  })

  test(`the drawing of the egg opens it too, on ${surface}`, async (...args) => {
    const [$] = args
    const { open } = start(args, ONE_EGG)
    const list = await $.ui.mount(pane('pets', surface))
    if (surface === 'vscode') await list.press({ key: 'egg-0-0', link: { href: 'https://egg-0.invalid' } })
    else await list.press({ key: 'egg-0' })
    expect([...open]).toEqual(['egg'])
    await list.unmount()
  })
}

test('there is an egg for each level with no pet yet, and none without growth', async (...args) => {
  const { eggs, write } = start(args, { growth: { level: 4, exp: 0 }, pets: { rabbit: 0, goose: 1 } })
  expect(await eggs()).toEqual(['tile-egg-0', 'tile-egg-1', 'tile-rabbit', 'tile-goose'])
  write('growth', undefined)
  expect(await eggs()).toEqual(['tile-rabbit', 'tile-goose'])
})

test('the bubble of a new level goes as the egg is opened', async (...args) => {
  const { openEgg, read } = start(args, { ...ONE_EGG, growth: { level: 2, exp: 0, hasNews: true } })
  const screen = await openEgg()
  expect(read('growth')).toMatchObject({ hasNews: true })
  await screen.press({ key: 'open-egg' })
  expect(read('growth')).not.toHaveProperty('hasNews')
  await screen.unmount()
})

test('a click draws once, and the pet is met at the end', async (...args) => {
  const { openEgg, clock, pets, unseen, eggs, read } = start(args, ONE_EGG)
  const screen = await openEgg()
  expect(unseen()).toBeUndefined()
  await screen.press({ key: 'open-egg' })
  const drawn = unseen()!
  expect([drawn in CREATURES, drawn === 'rabbit', pets()]).toEqual([true, false, ['rabbit']])
  expect(await eggs()).toEqual(['tile-egg-0', 'tile-rabbit'])
  await clock.advance(HATCH_MS - 10)
  expect(pets()).toEqual(['rabbit'])
  await clock.advance(20)
  expect([pets(), read('growth')]).toEqual([['rabbit', drawn], { level: 2, exp: 0 }])
  expect(await eggs()).toEqual(['tile-rabbit', `tile-${drawn}`])
  expect((await screen.findAll({ type: 'Button' })).map(({ key }) => key)).toEqual(['choose', 'stats', 'close'])
  await screen.unmount()
})

for (const surface of SURFACES) {
  test(`nothing skips the opening: it has no buttons, and a click on the egg waits for its end, on ${surface}`, async (...args) => {
    const { openEgg, clock, pets, read } = start(args, ONE_EGG)
    const screen = await openEgg(surface)
    await screen.press({ key: 'open-egg' })
    // In the desktop app the picture of the egg is a button itself.
    expect((await screen.findAll({ type: 'Button' })).map(({ key }) => key).filter(key => key !== 'egg')).toEqual([])
    // The terminal draws the egg itself; in VS Code it is a picture with a link over it.
    const click = () => surface === 'desktop' ? screen.press({ key: 'egg' }) : (surface === 'vscode' ? screen.press({ key: 'egg-0', link: { href: 'https://egg.invalid' } }) : (screen as unknown as { post: (data: unknown) => Promise<void> }).post({ type: 'egg' }))
    await click()
    await clock.advance(HATCH_MS - 10)
    await click()
    expect(pets()).toHaveLength(1)
    await clock.advance(10)
    const after = [pets(), read('pets')]
    expect(pets()).toHaveLength(2)
    await click()
    await clock.advance(HATCH_MS)
    expect([pets(), read('pets')]).toEqual(after)
    expect((await screen.findAll({ type: 'Button' })).map(({ key }) => key).filter(key => key !== 'egg')).toEqual(['choose', 'stats', 'close'])
    await screen.unmount()
  })
}

test('two clicks at once, at a clock that goes on between them, still come to the end', async (...args) => {
  const { openEgg, clock, pets } = start(args, ONE_EGG, { isSlow: true })
  const screen = await openEgg()
  const both = Promise.all([screen.press({ key: 'open-egg' }), screen.press({ key: 'open-egg' })])
  for (let ms = 0; ms < 20; ms++) await clock.advance(1)
  await both
  await clock.advance(HATCH_MS + 1_000)
  expect([pets().length, (await screen.findAll({ type: 'Button' })).map(({ key }) => key)]).toEqual([2, ['choose', 'stats', 'close']])
  await screen.unmount()
})

test('left half way, it hatches the same one', async (...args) => {
  const { openEgg, clock, pets, unseen } = start(args, ONE_EGG)
  const screen = await openEgg()
  await screen.press({ key: 'open-egg' })
  const drawn = unseen()!
  await clock.advance(3_000)
  await screen.unmount()

  const again = await openEgg()
  await clock.advance(HATCH_MS)
  expect([pets(), unseen()]).toEqual([['rabbit'], drawn])
  await again.press({ key: 'open-egg' })
  expect(unseen()).toBe(drawn)
  await clock.advance(HATCH_MS)
  expect(pets()).toEqual(['rabbit', drawn])
  await again.unmount()
})

test('what was drawn and is owned by now, or is gone from the catalog, is drawn again', async (...args) => {
  const { openEgg, unseen, write } = start(args, ONE_EGG)
  for (const stale of ['rabbit', 'gone']) {
    write('growth', { level: 2, exp: 0, unseen: stale })
    const screen = await openEgg()
    await screen.press({ key: 'open-egg' })
    expect([unseen() === stale, unseen()! in CREATURES]).toEqual([false, true])
    await screen.unmount()
  }
})

test('an egg gone meanwhile closes the screen and draws nobody', async (...args) => {
  const { openEgg, open, write, unseen, pets } = start(args, ONE_EGG)
  const screen = await openEgg()
  write('pets', { rabbit: 0, goose: 1 })
  await screen.press({ key: 'open-egg' })
  expect([[...open], unseen(), pets()]).toEqual([[], undefined, ['rabbit', 'goose']])
  await screen.unmount()
})

test('where there is no room nothing is drawn, and the egg waits', async (...args) => {
  const { openEgg, open, toasts, read } = start(args, ONE_EGG, { isPlaced: false })
  const screen = await openEgg()
  expect([[...open], toasts, read('growth'), read('pets')]).toEqual([[], [words.noRoomForEgg], ONE_EGG.growth, ONE_EGG.pets])
  await screen.unmount()
})

test('with no room for the list, the answer tells of the egg too', async (...args) => {
  const [$] = args
  start(args, ONE_EGG, { isPlaced: false })
  const text = (await $.command.run({ command: 'sidelings', args: 'pets', origin: { kind: 'composer' }, presentation: { isFullscreen: true, columns: 120 } }))?.text
  expect(text).toBe(`${words.petsList('Rabbit')} ${words.noRoomForEgg}`)
})

test('a store that refuses leaves the egg as it is, and the end is tried again', async (...args) => {
  const { openEgg, refuse, pets, clock } = start(args, ONE_EGG)
  const screen = await openEgg()
  refuse(true)
  await screen.press({ key: 'open-egg' })
  expect(pets()).toEqual(['rabbit'])
  refuse(false)
  await screen.press({ key: 'open-egg' })
  refuse(true)
  await clock.advance(HATCH_MS)
  refuse(false)
  expect(pets()).toEqual(['rabbit'])
  await clock.advance(1_000)
  expect(pets()).toHaveLength(2)
  await screen.unmount()
})

test('somebody new has two eggs, and one left after the first', async (...args) => {
  const { openEgg, clock, pets, eggs } = start(args, NEW)
  expect(await eggs()).toEqual(['tile-egg-0', 'tile-egg-1'])
  const screen = await openEgg()
  await screen.press({ key: 'open-egg' })
  await clock.advance(HATCH_MS)
  await screen.unmount()
  expect(await eggs()).toEqual(['tile-egg-0', `tile-${pets()[0]}`])
})

test('the first one comes out and greets once its screen is closed', async (...args) => {
  const [$] = args
  const { openEgg, clock, pets, said, read, open } = start(args, { ...NEW, settings: { isAsleep: true } })
  const screen = await openEgg()
  await screen.press({ key: 'open-egg' })
  await clock.advance(HATCH_MS + 10)
  const [first = ''] = pets()
  expect(read('settings')).toMatchObject({ pet: first, isHidden: false, isAsleep: false })
  expect([(await screen.findAll({ type: 'Button' })).map(({ key }) => key), said()]).toEqual([['stats', 'close'], undefined])
  await screen.press({ key: 'close' })
  await screen.unmount()
  expect([[...open], linesFor(CREATURES[first]!, 'en', 'hello').includes(said()!)]).toEqual([[], true])
  const beside = await $.ui.mount(BESIDE)
  expect((await beside.find({ key: 'pet' }))?.props.props).toMatchObject({ creature: first })
  await beside.unmount()
})

test('a later one comes out only where it is chosen', async (...args) => {
  const { openEgg, pets, said, read, write, clock } = start(args, { ...ONE_EGG, settings: { pet: 'rabbit' } })
  for (const [key, isOut] of [['close', false], ['choose', true]] as const) {
    write('growth', { level: pets().length + 1, exp: 0 })
    const screen = await openEgg()
    await screen.press({ key: 'open-egg' })
    await clock.advance(HATCH_MS)
    await screen.press({ key })
    await screen.unmount()
    expect([(read('settings') as { pet: string }).pet === pets().at(-1), said() !== undefined]).toEqual([isOut, isOut])
  }
})

test('the card of who came out can be opened, and brings it out where it is not', async (...args) => {
  const [$] = args
  const { openEgg, pets, said, read, open, clock } = start(args, { ...ONE_EGG, settings: { pet: 'rabbit' } })
  const screen = await openEgg()
  await screen.press({ key: 'open-egg' })
  await clock.advance(HATCH_MS)
  const drawn = pets().at(-1)!
  await screen.press({ key: 'stats' })
  await screen.unmount()
  expect([...open]).toEqual(['stats'])
  const card = await $.ui.mount(pane('stats'))
  expect((await card.findAll({ type: 'Button' })).map(({ key }) => key)).toEqual(['choose', 'close'])
  expect(await card.find({ type: 'Text', text: CREATURES[drawn]!.about.en.name.toUpperCase() })).toBeDefined()
  await card.press({ key: 'choose' })
  await card.unmount()
  expect([(read('settings') as { pet: string }).pet, said() !== undefined, [...open]]).toEqual([drawn, true, []])
  // The pet that is out has its card as before.
  const again = await $.ui.mount(pane('stats'))
  expect((await again.findAll({ type: 'Button' })).map(({ key }) => key)).toEqual(['card-feed', 'close'])
  await again.unmount()
})

/** What two sessions have in common. */
const shared = new Map<string, { value: unknown; version: number }>(Object.entries(ONE_EGG).map(([key, value]) => [key, { value, version: 1 }]))
const hatched: string[] = []
for (const session of ['one', 'the other']) {
  test(`two sessions open one egg: ${session}`, async (...args) => {
    const { openEgg, unseen, pets, read, clock } = start(args, Object.fromEntries([...shared].map(([key, { value }]) => [key, value])))
    const screen = await openEgg()
    await screen.press({ key: 'open-egg' })
    // The other one opens it after this has drawn, and before it has ended.
    hatched.push(unseen()!)
    shared.set('growth', { value: read('growth'), version: 2 })
    await clock.advance(HATCH_MS)
    expect([pets(), new Set(hatched).size]).toEqual([['rabbit', hatched[0]], 1])
    await screen.unmount()
  })
}
