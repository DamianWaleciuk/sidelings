import { expect, mock } from 'claude-code/testing'

import { CREATURES } from '../src/creatures/catalog'
import { TICK_MS } from '../src/creatures/model/animation'
import type { Creature } from '../src/creatures/model/creature'
import { HATCH_MS, SPIN } from '../src/creatures/model/hatch-timeline'
import { CELL_HEIGHT, paint } from '../src/creatures/model/paint'
import { floorOf, sceneAt } from '../src/ui/hatch/scene'
import { shadowIndex, shadowOf } from '../src/ui/hatch/shadow'
import { STAR } from '../src/ui/hatch/motion'
import { HATCH_SIZE } from '../src/ui/styles/terminal'
import { TIERS } from '../src/ui/styles/theme'
import { petName, wordsIn } from '../src/words'
import { test } from './kit'

const ALL = Object.values(CREATURES)
const SHADOWS = ALL.map(({ still }) => shadowOf(still))
const [WIDTH, HEIGHT, FLOOR] = [200, 112, 88]
const ofStars = (stars: number) => ALL.find(({ rarity }) => rarity === stars)!
const at = (ms: number, creature: Creature) =>
  sceneAt(ms, { creature, shadows: SHADOWS, target: ALL.indexOf(creature), width: WIDTH, height: HEIGHT, scale: 2, turn: ms })

/** The colours that are seen. */
const coloursOf = ({ grid, palette }: ReturnType<typeof sceneAt>) => [...new Set(grid.join('').replaceAll('.', ''))].map(key => palette[key]).sort()

test('the shadows change at every step and end with the one drawn', () => {
  for (const count of [2, 5, 23, 25, 30, 35]) {
    const seen = Array.from({ length: SPIN.length + 1 }, (_, n) => shadowIndex(1, SPIN.length - n, count))
    expect(seen.at(-1)).toBe(1)
    expect(seen.filter((one, n) => n > 0 && one === seen[n - 1])).toEqual([])
    // All of them are seen, however many there are.
    expect(new Set(seen).size).toBe(count)
  }
  expect(shadowIndex(0, 7, 1)).toBe(0)
})

test('a shadow is the filled outline, closed at the floor', () => {
  expect(shadowOf(['.....', '.SSS.', '.S.S.', '.S.S.'])).toEqual(['.....', '.OOO.', '.OOO.', '.OOO.'])
  // A way in from the side leaves it open there.
  expect(shadowOf(['.SSS.', '.S...', '.SSS.'])).toEqual(['.OOO.', '.O...', '.OOO.'])
})

test('nothing tells the stars before the last shadow blinks', () => {
  const [common, rare] = [ofStars(1), ofStars(5)]
  for (const ms of [0, 3_000, 6_300, 9_000, HATCH_MS - 700]) expect([ms, coloursOf(at(ms, rare))]).toEqual([ms, coloursOf(at(ms, common))])
  for (const creature of [common, rare]) {
    expect(coloursOf(at(HATCH_MS - 700, creature))).not.toContain(TIERS[creature.rarity])
    expect(coloursOf(at(HATCH_MS - 500, creature))).toContain(TIERS[creature.rarity])
  }
})

test('the rays thin out towards the middle, and only the shape itself covers them', () => {
  const creature = ofStars(3)
  const centre = { x: WIDTH / 2, y: FLOOR - 36 }
  const { grid, palette } = at(6_000, creature)
  const dots = (from: number, to: number) =>
    grid.flatMap((row, y) => [...row].filter((key, x) => key === 'r' && Math.hypot(x - centre.x, (y - centre.y) / 0.8) >= from && Math.hypot(x - centre.x, (y - centre.y) / 0.8) < to)).length
  expect(palette.r).toBeDefined()
  expect(dots(80, 100)).toBeGreaterThan(dots(40, 60))

  // Round a shadow: rays within its frame, beside its shape. None within the shape.
  const ms = HATCH_MS - 900
  const [held, bare] = [at(ms, creature), sceneAt(ms, { creature, shadows: [['..']], target: 0, width: WIDTH, height: HEIGHT, scale: 2, turn: ms })]
  const shape = SHADOWS[ALL.indexOf(creature)]!
  const [left, top] = [Math.round((WIDTH - shape[0]!.length * 2) / 4) * 2, FLOOR - shape.length * 2]
  const isShape = (x: number, y: number) => (shape[Math.floor((y - top) / 2)]?.[Math.floor((x - left) / 2)] ?? '.') !== '.'
  let beside = 0
  for (let y = top; y < FLOOR; y += 1) {
    for (let x = left; x < left + shape[0]!.length * 2; x += 1) {
      if (isShape(x, y)) expect(held.grid[y]![x]).not.toBe('r')
      else {
        expect(held.grid[y]![x]).toBe(bare.grid[y]![x])
        if (held.grid[y]![x] === 'r') beside += 1
      }
    }
  }
  expect(beside).toBeGreaterThan(0)
})

test('the one that hatches keeps its own colours, and the rarer has more to celebrate', () => {
  const dots = (creature: Creature, ms: number, colour: string | undefined) => {
    const { grid, palette } = at(HATCH_MS + ms, creature)
    return [...grid.join('')].filter(key => key !== '.' && palette[key] === colour).length
  }
  for (const creature of ALL) expect([creature.id, dots(creature, 5_000, creature.palette.O) > 0]).toEqual([creature.id, true])
  // The rays stay round the rare ones alone.
  expect([1, 2, 3, 4, 5].map(stars => dots(ofStars(stars), 10_000, TIERS[ofStars(stars).rarity]) > 200)).toEqual([false, false, false, true, true])
})

test('over it are only the stars it has, in the colour of so many', () => {
  const dotsOfStar = STAR.join('').replaceAll('.', '').length
  for (const stars of [1, 2, 3, 4, 5]) {
    const creature = ofStars(stars)
    const { grid, palette } = at(HATCH_MS + 10_000, creature)
    expect([grid.join('').replace(/[^x]/g, '').length, palette.x]).toEqual([stars * dotsOfStar, TIERS[creature.rarity]])
  }
})

test('every size is whole, however small', () => {
  for (const [width, height, scale] of [[240, 144, 2], [140, 104, 2], [138, 100, 1], [40, 32, 1]] as const) {
    for (const ms of [0, 5_000, 6_500, 9_000, HATCH_MS + 100, HATCH_MS + 1_000]) {
      const { grid } = sceneAt(ms, { creature: ofStars(5), shadows: SHADOWS, target: 0, width, height, scale, turn: ms })
      expect([grid.length, new Set(grid.map(row => row.length))]).toEqual([height, new Set([width])])
    }
  }
})

test('a frame is drawn within its tick', () => {
  const creature = ofStars(5)
  const scene = { creature, shadows: SHADOWS, target: 0, width: 240, height: 144, scale: 2 } as const
  const timeOf = (ms: number) => {
    const before = performance.now()
    const { grid, palette } = sceneAt(ms, { ...scene, turn: ms })
    paint(grid, palette)
    return performance.now() - before
  }
  const moments = Array.from({ length: 10 }, (_, index) => (index / 10) * (HATCH_MS + 2_000))
  // The best of a few tries, as the other tests keep the computer busy.
  const times = moments.map(ms => Math.min(...Array.from({ length: 8 }, () => timeOf(ms))))
  expect(times.reduce((sum, time) => sum + time, 0) / times.length).toBeLessThan(TICK_MS)
})

const PANE = { title: 'Egg', isFocused: true, bodyColumns: 100, placement: 'full', scroll: { offset: 0, bodyRows: 34 }, view: {} } as const
const words = wordsIn('en')

for (const surface of ['terminal'] as const) {
  const open = async ([$, on]: Parameters<Extract<Parameters<typeof test>[1], (...args: never[]) => unknown>>) => {
    mock.clock(on, { now: 1_000_000 })
    mock.store(on, { growth: { level: 2, exp: 0 }, pets: { rabbit: 0 } })
    on('ui.open', () => ({ value: { isPlaced: true } }))
    on('ui.close', () => ({ value: undefined }))
    on('ui.panes', () => ({ value: [] }))
    const list = await $.ui.mount({ plugin: 'sidelings', component: 'Pane', requestId: 'pets', surface, props: PANE })
    await list.press({ key: 'open-egg-0' })
    await list.unmount()
    const ui = await $.ui.mount({ plugin: 'sidelings', component: 'Pane', requestId: 'egg', surface, props: PANE })
    const read = async () => (await ui.find({ type: 'Box', in: 'hatch' }))?.text.replaceAll('\u00a0', ' ') ?? ''
    const click = () => ui.pointer({ type: 'down', x: 5, y: 5, button: 'left', in: 'hatch' })
    const hatched = async () => {
      const id = (await ui.find({ key: 'hatch' }))?.props.props as { creature?: string }
      return petName(CREATURES[id.creature!]!, 'en').toUpperCase()
    }
    return { ui, read, click, hatched }
  }

  test(`a click on the large egg plays it, and nothing ends it before the drawing has played, on ${surface}`, async (...args) => {
    const { ui, read, click, hatched } = await open(args)
    expect(await read()).toContain(words.clickEgg)
    await click()
    const name = await hatched()
    await ui.advance(1_000)
    expect([(await read()).includes(words.clickEgg), (await read()).includes(name)]).toEqual([false, false])
    expect((await ui.findAll({ type: 'Button' })).map(({ key }) => key)).toEqual([])
    await click()
    await ui.advance(1_000)
    expect([(await read()).includes(name), (await ui.findAll({ type: 'Button' })).map(({ key }) => key)]).toEqual([false, []])
    // The drawing tells when it is at its end, also where the timer of the hooks module was lost.
    await ui.advance(HATCH_MS)
    await ui.advance(1_000)
    expect([await read(), (await ui.findAll({ type: 'Button' })).map(({ key }) => key)]).toEqual([expect.stringContaining(name), ['choose', 'stats', 'close']])
    await ui.unmount()
  })

  test(`with reduced motion a click shows who it is at once, on ${surface}`, async (...args) => {
    const { ui, read, click, hatched } = await open(args)
    await ui.setMotionReduced(true)
    await click()
    await ui.advance(40)
    expect(await read()).toContain(await hatched())
    expect((await ui.findAll({ type: 'Button' })).map(({ key }) => key)).toEqual(['choose', 'stats', 'close'])
    const still = JSON.stringify(await ui.drawn({ in: 'hatch' }))
    await ui.advance(2_000)
    expect(JSON.stringify(await ui.drawn({ in: 'hatch' })) === still).toBe(true)
    await ui.unmount()
  })
}

test('in the smallest window the tallest creature and its shadow stand on the floor whole', () => {
  const tallest = Math.max(...ALL.map(({ height }) => height))
  for (const rows of [HATCH_SIZE.least.rows, HATCH_SIZE.least.rows + 1, HATCH_SIZE.large.rows, HATCH_SIZE.most.rows]) {
    const height = rows * CELL_HEIGHT
    expect([rows, floorOf(height) >= tallest, floorOf(height) <= height, floorOf(height) % CELL_HEIGHT]).toEqual([rows, true, true, 0])
  }
  // Where there is room, the floor is where the sketch has it.
  expect(floorOf(HEIGHT)).toBe(FLOOR)
})
