import { expect } from 'claude-code/testing'

import { BURST_HEIGHT, BURST_MS, BURST_SCRAPS, HURT_MS } from '../src/click-rules'
import { CREATURES } from '../src/creatures/catalog'
import dragon from '../src/creatures/catalog/dragon'
import { REACTIONS as AXOLOTL } from '../src/creatures/catalog/axolotl/reactions'
import { REACTIONS as BEAVER } from '../src/creatures/catalog/beaver/reactions'
import { REACTIONS as BROKER_HAMSTER } from '../src/creatures/catalog/broker-hamster/reactions'
import { REACTIONS as CAPYBARA } from '../src/creatures/catalog/capybara/reactions'
import { REACTIONS as CODE_KNIGHT } from '../src/creatures/catalog/code-knight/reactions'
import { REACTIONS as CRAB } from '../src/creatures/catalog/crab/reactions'
import { REACTIONS as DAEMON } from '../src/creatures/catalog/daemon/reactions'
import { REACTIONS as DEFAULT_CUBE } from '../src/creatures/catalog/default-cube/reactions'
import { REACTIONS as DRAGON } from '../src/creatures/catalog/dragon/reactions'
import { REACTIONS as FIRE_FOX } from '../src/creatures/catalog/fire-fox/reactions'
import { REACTIONS as FIRE_SALAMANDER } from '../src/creatures/catalog/fire-salamander/reactions'
import { REACTIONS as FLOPPY } from '../src/creatures/catalog/floppy/reactions'
import { REACTIONS as FOUL_FOWL } from '../src/creatures/catalog/foul-fowl/reactions'
import { REACTIONS as GHOST } from '../src/creatures/catalog/ghost/reactions'
import { REACTIONS as GLITCHY_GOAT } from '../src/creatures/catalog/glitchy-goat/reactions'
import { REACTIONS as GOLDEN_FISH } from '../src/creatures/catalog/golden-fish/reactions'
import { REACTIONS as GOOSE } from '../src/creatures/catalog/goose/reactions'
import { REACTIONS as GRUMPY_CAT } from '../src/creatures/catalog/grumpy-cat/reactions'
import { REACTIONS as HEDGEHOG } from '../src/creatures/catalog/hedgehog/reactions'
import { REACTIONS as HONEY_BADGER } from '../src/creatures/catalog/honey-badger/reactions'
import { REACTIONS as MIMIC } from '../src/creatures/catalog/mimic/reactions'
import { REACTIONS as MOTH } from '../src/creatures/catalog/moth/reactions'
import { REACTIONS as OCTOPUS } from '../src/creatures/catalog/octopus/reactions'
import { REACTIONS as OFFLINE_DINO } from '../src/creatures/catalog/offline-dino/reactions'
import { REACTIONS as OPOSSUM } from '../src/creatures/catalog/opossum/reactions'
import { REACTIONS as OWL } from '../src/creatures/catalog/owl/reactions'
import { REACTIONS as PAPERCLIP } from '../src/creatures/catalog/paperclip/reactions'
import { REACTIONS as PENGUIN } from '../src/creatures/catalog/penguin/reactions'
import { REACTIONS as POTATO } from '../src/creatures/catalog/potato/reactions'
import { REACTIONS as PRAIRIE_DOG } from '../src/creatures/catalog/prairie-dog/reactions'
import { REACTIONS as RABBIT } from '../src/creatures/catalog/rabbit/reactions'
import { REACTIONS as RACCOON } from '../src/creatures/catalog/raccoon/reactions'
import { REACTIONS as ROBOT } from '../src/creatures/catalog/robot/reactions'
import { REACTIONS as RUBBER_DUCK } from '../src/creatures/catalog/rubber-duck/reactions'
import { REACTIONS as SHIBA } from '../src/creatures/catalog/shiba/reactions'
import { REACTIONS as SIGMA } from '../src/creatures/catalog/sigma/reactions'
import { REACTIONS as SKELETON } from '../src/creatures/catalog/skeleton/reactions'
import { REACTIONS as SNAIL } from '../src/creatures/catalog/snail/reactions'
import { REACTIONS as SPAGHETTI_MONSTER } from '../src/creatures/catalog/spaghetti-monster/reactions'
import { REACTIONS as WEDNESDAY_FROG } from '../src/creatures/catalog/wednesday-frog/reactions'
import { REACTIONS as WOLFIT } from '../src/creatures/catalog/wolfit/reactions'
import { TICK_MS, inTicks } from '../src/creatures/model/animation'
import { createBurst } from '../src/creatures/model/burst'
import { burstMsOf, createBurstScene } from '../src/creatures/model/burst-scene'
import { EMPTY } from '../src/creatures/model/creature'
import { ready } from '../src/creatures/model/late'
import { CELL_HEIGHT, CELL_WIDTH, SIDE_ROOM } from '../src/creatures/model/paint'
import { MAX_BIT, MIN_COLOURS, WAYS } from '../src/creatures/model/reactions'
import { createCreature } from '../src/creatures/model/recipe'
import type { Animation, Grid, Palette } from '../src/creatures/model/creature'
import type { Ready } from '../src/creatures/model/late'
import type { Burst, Reactions } from '../src/creatures/model/reactions'
import { test } from './kit'

/** What the artists drew, of which a creature shows only the frames. A test cannot import by a name it works out, so each is named here. */
const OWN: Readonly<Record<string, Reactions>> = {
  axolotl: AXOLOTL,
  beaver: BEAVER,
  'broker-hamster': BROKER_HAMSTER,
  capybara: CAPYBARA,
  'code-knight': CODE_KNIGHT,
  crab: CRAB,
  daemon: DAEMON,
  'default-cube': DEFAULT_CUBE,
  dragon: DRAGON,
  'fire-fox': FIRE_FOX,
  'fire-salamander': FIRE_SALAMANDER,
  floppy: FLOPPY,
  'foul-fowl': FOUL_FOWL,
  ghost: GHOST,
  'glitchy-goat': GLITCHY_GOAT,
  'golden-fish': GOLDEN_FISH,
  goose: GOOSE,
  'grumpy-cat': GRUMPY_CAT,
  hedgehog: HEDGEHOG,
  'honey-badger': HONEY_BADGER,
  mimic: MIMIC,
  moth: MOTH,
  octopus: OCTOPUS,
  'offline-dino': OFFLINE_DINO,
  opossum: OPOSSUM,
  owl: OWL,
  paperclip: PAPERCLIP,
  penguin: PENGUIN,
  potato: POTATO,
  'prairie-dog': PRAIRIE_DOG,
  rabbit: RABBIT,
  raccoon: RACCOON,
  robot: ROBOT,
  'rubber-duck': RUBBER_DUCK,
  shiba: SHIBA,
  sigma: SIGMA,
  skeleton: SKELETON,
  snail: SNAIL,
  'spaghetti-monster': SPAGHETTI_MONSTER,
  'wednesday-frog': WEDNESDAY_FROG,
  wolfit: WOLFIT,
}
const REACTING = ['petted', 'hurt', 'grave', 'risen'] as const

function reactionsOf(id: string): Ready<Reactions> {
  const own = OWN[id]
  if (own === undefined) throw new Error(`add the reactions of ${id} to OWN, at the top of this file`)
  return ready(own)
}

/** Plain ones, for what only a recipe can show. */
const PLAIN_REACTIONS: Reactions = {
  palette: { '#': '#8d93a6' },
  burst: {
    palette: { S: '#ffd24a', R: '#ff6b7e', G: '#7bd88f', B: '#5cc8ff' },
    bits: [['.S.', 'SSS', 'S.S'], ['.R.', 'RRR', '.R.']],
    way: 'fountain',
  },
  hurt: {},
  grave: ['.####.', '#    #', '######', '######'],
  risen: [{ isGone: true, over: [['grave', 0, 0]], ms: 100 }, { ms: 100 }],
}

/** The key of the lines around a hurt pet. */
const PAIN = '*'

const lengthOf = (animation: Animation) => animation.reduce((sum, { ms }) => sum + ms, 0)
const textOf = (grid: Grid) => grid.join('\n')
const dotsOf = (grid: Grid, key: string) => grid.flatMap((row, y) => [...row].flatMap((dot, x) => (dot === key ? [{ x, y }] : [])))
const eyesAt = (grid: Grid) => Math.min(...dotsOf(grid, 'E').map(({ y }) => y))
const topOf = (grid: Grid) => grid.findIndex(row => !isBlank([row]))
const isBlank = (grid: Grid) => grid.every(row => [...row].every(key => key === EMPTY))
const isKnown = (grid: Grid, palette: Palette) => grid.every(row => [...row].every(key => key === EMPTY || key in palette))

const countLit = (grid: Grid) => [...textOf(grid)].filter(key => key !== EMPTY && key !== '\n').length

const averageOf = (numbers: readonly number[]) => numbers.reduce((sum, number) => sum + number, 0) / numbers.length

/** The separate pieces of a frame: dots that touch, at a corner too, are one. */
function countPieces(grid: Grid): number {
  const left = new Set(grid.flatMap((row, y) => [...row].flatMap((key, x) => (key === EMPTY ? [] : [`${x},${y}`]))))
  let pieces = 0
  for (const first of left) {
    pieces += 1
    const open = [first]
    while (open.length > 0) {
      const at = open.pop()!
      if (!left.delete(at)) continue
      const [x = 0, y = 0] = at.split(',').map(Number)
      for (const dy of [-1, 0, 1]) for (const dx of [-1, 0, 1]) if (left.has(`${x + dx},${y + dy}`)) open.push(`${x + dx},${y + dy}`)
    }
  }
  return pieces
}

/** The part of the lit characters that two colours share, so that one of them is drawn wrong. */
function spoiltIn(grids: readonly Grid[]): number {
  const cells = grids.flatMap(grid =>
    grid.flatMap((row, y) =>
      y % CELL_HEIGHT > 0 ? [] : [...row].flatMap((_, x) => (x % CELL_WIDTH > 0 ? [] : [new Set(grid.slice(y, y + CELL_HEIGHT).flatMap(line => [...line.slice(x, x + CELL_WIDTH)].filter(key => key !== EMPTY)))])),
    ),
  )
  return cells.filter(keys => keys.size > 1).length / cells.filter(keys => keys.size > 0).length
}

/** The frame shown so many ms into an animation that is played once and stays at its end. */
function frameAt(animation: Animation, ms: number): Grid {
  let end = 0
  return (animation.find(step => (end += step.ms) > ms) ?? animation.at(-1)!).grid
}

const SPARK = ['.#.', '#.#', '.#.']
/** A burst with no pet before it: all that flies over the head and down to the ground of a frame this high. */
const skyOver = (height: number) => BURST_HEIGHT + height

/** Why a burst of this width, with no pet before it, is no explosion. `pieces` is how many things apart from each other, of any size, the frame with the most of them must have. */
function dullnessOf(burst: Animation, width: number, pieces = 14): string[] {
  const grids = burst.map(({ grid }) => grid)
  const flash = grids[0]!.flatMap((row, y) => [...row].flatMap((key, x) => (key === EMPTY ? [] : [{ x, y }])))
  // The lines of speed, which are there before, are gone by then.
  const spray = frameAt(burst, 260)
  const lit = grids.map(countLit)
  const most = Math.max(...lit)
  const fading = lit.slice(lit.indexOf(most))
  const half = Math.floor(fading.length / 2)
  const checks = {
    flash: flash.length >= 6 && flash.every(({ x, y }) => Math.abs(x - (width - 1) / 2) <= 3 && y >= BURST_HEIGHT - CELL_HEIGHT && y < BURST_HEIGHT + CELL_HEIGHT),
    left: !isBlank(spray.map(row => row.slice(0, width / 4))),
    right: !isBlank(spray.map(row => row.slice(-width / 4))),
    up: !isBlank(spray.slice(0, BURST_HEIGHT / 2)),
    down: grids.some(grid => !isBlank(grid.slice(-1))),
    pieces: Math.max(...grids.map(countPieces)) >= Math.min(pieces, BURST_SCRAPS / 2),
    ticks: burst.every(({ ms }) => ms % TICK_MS === 0),
    pace: burst.every(({ ms }, step) => step === 0 || ms >= burst[step - 1]!.ms),
    fading: averageOf(fading.slice(0, half)) > averageOf(fading.slice(half)) && fading.at(-2)! <= (most * 2) / 3 && fading.at(-1) === 0,
    colours: spoiltIn(grids) < 0.1,
  }
  return Object.entries(checks).flatMap(([name, isRight]) => (isRight ? [] : [name]))
}

/** What is wrong with a burst of this size. */
function faultsOf(burst: Animation, palette: Palette, width: number, height: number): string[] {
  const grids = burst.map(({ grid }) => grid)
  const checks = {
    size: grids.every(grid => grid.length === height && grid.every(row => row.length === width)),
    colours: grids.every(grid => isKnown(grid, palette)),
    length: lengthOf(burst) === Math.ceil(BURST_MS / TICK_MS) * TICK_MS,
    changes: new Set(grids.map(textOf)).size >= 6,
    end: grids.findIndex(isBlank) === grids.length - 1,
  }
  return Object.entries(checks).flatMap(([name, isRight]) => (isRight ? [] : [name]))
}

/** Whether an empty dot is in a gap of at most two, between dots of one row or of one column. */
function isInGap(grid: Grid, x: number, y: number): boolean {
  const far = (dx: number, dy: number) => [1, 2].find(by => (grid[y + dy * by]?.[x + dx * by] ?? EMPTY) !== EMPTY) ?? Infinity
  return far(-1, 0) + far(1, 0) <= 3 || far(0, -1) + far(0, 1) <= 3
}

/** The dots no way leads to from the edge of the frame, but over those of the pet or by a small gap. */
function insideOf(grid: Grid): { x: number; y: number }[] {
  const left = new Set(grid.flatMap((row, y) => [...row].flatMap((key, x) => (key === EMPTY && !isInGap(grid, x, y) ? [`${x},${y}`] : []))))
  const [right, bottom] = [grid[0]!.length - 1, grid.length - 1]
  const open = [...left].filter(at => {
    const [x, y] = at.split(',').map(Number)
    return x === 0 || y === 0 || x === right || y === bottom
  })
  while (open.length > 0) {
    const at = open.pop()!
    if (!left.delete(at)) continue
    const [x = 0, y = 0] = at.split(',').map(Number)
    for (const next of [`${x - 1},${y}`, `${x + 1},${y}`, `${x},${y - 1}`, `${x},${y + 1}`]) if (left.has(next)) open.push(next)
  }
  return [...left].map(at => {
    const [x = 0, y = 0] = at.split(',').map(Number)
    return { x, y }
  })
}

/** Seen from the side, with the far eye hidden. */
const ONE_EYED = new Set(['capybara', 'golden-fish', 'offline-dino'])
/** Solid drawings, which have no inside for confetti to fall into. */
const SOLID = new Set(['sigma'])

for (const [id, { animations, palette, width, height, burst }] of Object.entries(CREATURES)) {
  test(`${id} answers clicks in frames of its size and its colours`, () => {
    for (const mood of REACTING) {
      for (const { grid } of animations[mood]) {
        expect([mood, grid.length, grid.every(row => row.length === width), isKnown(grid, palette)]).toEqual([mood, height, true, true])
      }
    }
    const happy = new Set(animations.happy.map(({ grid }) => textOf(grid)))
    expect(animations.petted.filter(({ grid }) => happy.has(textOf(grid)))).toEqual([])
  })

  test(`${id} is hurt with crosses for eyes and lines around it`, () => {
    expect(lengthOf(animations.hurt)).toBe(HURT_MS)
    for (const { grid } of animations.hurt) {
      const eyes = dotsOf(grid, 'E').sort((a, b) => a.x - b.x)
      expect(eyes.length).toBe(ONE_EYED.has(id) ? 5 : 10)
      for (const eye of [eyes.slice(0, 5), eyes.slice(5)].filter(one => one.length > 0)) {
        const [left, top] = [Math.min(...eye.map(({ x }) => x)), Math.min(...eye.map(({ y }) => y))]
        const drawn = eye.map(({ x, y }) => `${x - left},${y - top}`).sort()
        expect(drawn).toEqual(['0,0', '0,2', '1,1', '2,0', '2,2'])
        // In one row of characters, or the outline next to it takes half of the cross.
        expect(Math.floor(top / CELL_HEIGHT)).toBe(Math.floor((top + 2) / CELL_HEIGHT))
      }

      const lines = dotsOf(grid, PAIN)
      expect(lines.length).toBeGreaterThan(11)
      expect([lines.some(({ x }) => x < width / 2), lines.some(({ x }) => x >= width / 2)]).toEqual([true, true])
      const shared = lines.filter(({ x, y }) => {
        const [left, top] = [x - (x % CELL_WIDTH), y - (y % CELL_HEIGHT)]
        return grid.slice(top, top + CELL_HEIGHT).some(row => [...row.slice(left, left + CELL_WIDTH)].some(key => key !== EMPTY && key !== PAIN))
      })
      expect(shared).toEqual([])
    }
  })

  test(`${id} is hurt and rises on the terminal for as long as the mood lasts`, () => {
    for (const mood of ['petted', 'hurt', 'risen'] as const) {
      // Each step stays until the tick at which its time is over.
      const played = animations[mood].reduce((sum, { ms }) => sum + Math.ceil(ms / TICK_MS) * TICK_MS, 0)
      expect([mood, played]).toEqual([mood, lengthOf(animations[mood])])
    }
  })

  test(`${id} has a grave that drops and stays`, () => {
    const { grave } = animations
    expect(grave.flatMap(({ grid }) => dotsOf(grid, 'E'))).toEqual([])
    const standing = grave.at(-1)!
    expect(lengthOf(grave) - standing.ms).toBeLessThan(601)
    expect(grave.length).toBeGreaterThan(2)
    expect(standing.ms >= 10 * 60_000).toBe(true)
    expect(isBlank(standing.grid.slice(-1))).toBe(false)
    expect(topOf(grave[0].grid)).toBeLessThan(topOf(standing.grid))
  })

  test(`${id} rises out of the ground and is itself again`, () => {
    const { risen } = animations
    expect([lengthOf(risen) >= 1_200, lengthOf(risen) <= 2_500]).toEqual([true, true])
    expect(dotsOf(risen[0].grid, 'E')).toEqual([])
    const end = eyesAt(risen.at(-1)!.grid)
    expect(Number.isFinite(end)).toBe(true)
    expect(risen.some(({ grid }) => end - eyesAt(grid) >= 4)).toBe(true)
  })

  test(`${id} has a burst that is an explosion and falls to the ground`, () => {
    const { burst: own } = reactionsOf(id)
    // Many particles are fewer and larger pieces than scraps.
    const pieces = own.count === undefined ? 14 : 10
    // It flies over the creature, not over the room on its sides.
    const over = width - 2 * SIDE_ROOM
    const flight = createBurst(own, { width: over, height: skyOver(height) })
    expect([...faultsOf(flight, own.palette, over, skyOver(height)), ...dullnessOf(flight, over, pieces)]).toEqual([])
  })

  test(`${id} plays its joy before the burst, and nothing of that is on it`, () => {
    const { petted } = animations
    const { animation, palette: colours } = burst
    // The terminal goes on at a tick only, so any other step would be shown for longer than it says.
    expect([...petted, ...animation].filter(({ ms }) => ms % TICK_MS > 0)).toEqual([])
    expect(lengthOf(animation)).toBe(burstMsOf(petted))
    expect(animation.filter(({ grid }) => grid.length !== skyOver(height) || grid.some(row => row.length !== width) || !isKnown(grid, colours))).toEqual([])

    // The keys of the creature keep their colours, and those of the burst are others.
    expect(Object.entries(palette).filter(([key, colour]) => colours[key] !== colour)).toEqual([])
    const confetti = Object.keys(colours).filter(key => !(key in palette))
    expect(confetti.map(key => colours[key]).sort()).toEqual(Object.values(reactionsOf(id).burst.palette).sort())

    const isConfetti = (key: string) => confetti.includes(key)
    const isPet = (key: string) => key !== EMPTY && !isConfetti(key)
    const inside = insideOf(petted[0].grid)
    if (!SOLID.has(id)) expect(inside.length).toBeGreaterThan(20)
    const wrong: string[] = []
    let isSeenBeside = false
    for (let ms = 0; ms < lengthOf(animation); ms += 10) {
      const scene = frameAt(animation, ms)
      const below = scene.slice(BURST_HEIGHT)
      const pet = frameAt(petted, ms)
      if (textOf(below.map(row => row.replace(/./gu, key => (isConfetti(key) ? EMPTY : key)))) !== textOf(pet)) wrong.push(`${ms}: not the pet`)
      if (!isBlank(scene.slice(0, BURST_HEIGHT).map(row => row.replace(/./gu, key => (isPet(key) ? key : EMPTY))))) wrong.push(`${ms}: the pet is too high`)
      for (let y = 0; y < height; y += CELL_HEIGHT) {
        for (let x = 0; x < width; x += CELL_WIDTH) {
          const keys = below.slice(y, y + CELL_HEIGHT).flatMap(row => [...row.slice(x, x + CELL_WIDTH)])
          if (keys.some(isConfetti) && keys.some(isPet)) wrong.push(`${ms}: shares a character at ${x},${y}`)
        }
      }
      // Rocking and hopping it is the same outline elsewhere; the squat is lower by a row, and is seen to by the test of the cover.
      const [from, to] = [petted[0].grid, pet].map(grid => ({ x: Math.min(...dotsOf(grid, 'E').map(eye => eye.x)), y: eyesAt(grid) })) as [{ x: number; y: number }, { x: number; y: number }]
      if (to.y <= from.y && inside.some(({ x, y }) => isConfetti(below[y + to.y - from.y]?.[x + to.x - from.x] ?? EMPTY))) wrong.push(`${ms}: inside of the pet`)
      isSeenBeside ||= below.slice(topOf(pet)).some(row => [...row].some(isConfetti))
    }
    expect([wrong, isSeenBeside]).toEqual([[], true])

    expect(textOf(animation.at(-1)!.grid)).toBe(textOf([...Array<string>(BURST_HEIGHT).fill(EMPTY.repeat(width)), ...petted.at(-1)!.grid]))
  })
}

for (const width of [20, 24, 28]) {
  test(`every way is an explosion at a width of ${width}, and no two are the same`, () => {
    const { palette, bits } = PLAIN_REACTIONS.burst
    const height = skyOver(24)
    const flights = WAYS.map(way => ({ way, flight: createBurst({ palette, bits, way }, { width, height }) }))
    expect(flights.flatMap(({ way, flight }) => [...faultsOf(flight, palette, width, height), ...dullnessOf(flight, width)].map(fault => `${way}, ${width}: ${fault}`))).toEqual([])
    expect(new Set(flights.map(({ flight }) => flight.map(({ grid }) => textOf(grid)).join())).size).toBe(WAYS.length)
  })
}

/** Whether a drawing is there, over anything that shows through it. */
const holds = (grid: Grid, bit: Grid) =>
  grid.some((_, y) => [...grid[0]!].some((__, x) => bit.every((row, dy) => [...row].every((key, dx) => key === EMPTY || grid[y + dy]?.[x + dx] === key))))

test('nothing vanishes in the air: a thing ends on the ground or with a spark', () => {
  const height = skyOver(24)
  // A colour for each scrap, so that every one of them can be followed.
  const keys = Array.from({ length: 60 }, (_, index) => String.fromCharCode(0x400 + index))
  const palette = Object.fromEntries([...keys, 'P', 'Q', 'R'].map(key => [key, '#111111']))
  const sparkOf = (key: string) => SPARK.map(row => row.replaceAll('#', key))
  const particle = ['PPP', 'P.P']
  for (const width of [20, 28]) {
    for (const way of WAYS) {
      for (const count of [3, 8]) {
        const grids = createBurst({ palette, bits: [particle, ['.Q.', 'QQQ'], ['R.R', 'RRR']], way, count }, { width, height }).map(({ grid }) => grid)
        const lost = keys.filter(key => {
          const last = grids.findLastIndex(grid => grid.some(row => row.includes(key)))
          // The first steps hold the flash and the lines of speed, in the colours of scraps too.
          return last >= 4 && !grids[last]!.at(-1)!.includes(key) && !holds(grids[last]!, sparkOf(key))
        })
        expect([way, width, count, lost]).toEqual([way, width, count, []])
        // A particle goes out in the colour it has.
        const last = grids.findLastIndex(grid => holds(grid, particle))
        const isDown = grids.slice(last, last + 2).some(grid => grid.at(-1)!.includes('P'))
        expect([way, width, count, isDown || grids[last + 1]!.some(row => row.includes('P'))]).toEqual([way, width, count, true])
      }
    }
  }
})

test('steps in whole ticks end at the last one before they would have, and none is lost', () => {
  const inMs = (...all: number[]) => inTicks(all.map(ms => ({ grid: ['.'], ms })) as unknown as Animation).map(({ ms }) => ms)
  expect(inMs(100, 100, 100, 100)).toEqual([80, 120, 80, 120])
  expect(inMs(80, 120)).toEqual([80, 120])
  expect(inMs(10, 100)).toEqual([40, 40])
})

/** An outline at the left edge of 16 by 16 dots, with a gap of two dots at the top. */
const JAR: Grid = [...Array<string>(4).fill(EMPTY.repeat(16)), 'OOOOO..OOOOO....', ...Array<string>(10).fill('O..........O....'), 'OOOOOOOOOOOO....']

test('the burst is behind the pet, and does not get in by a gap in its outline', () => {
  const burst: Burst = { ...PLAIN_REACTIONS.burst, palette: { O: '#111111', S: '#222222', R: '#333333', G: '#444444' } }
  // Moved to the left it loses a side to the edge, and is no more open for that.
  const places = [0, -2, 2]
  const [first, ...rest] = places.map(x => ({ pose: JAR, x, ms: 400 }))
  const { animation, palette } = createBurstScene(burst, [first!, ...rest], { O: '#ffffff' })
  expect(palette.O).toBe('#ffffff')
  expect(Object.values(palette).sort()).toEqual(['#111111', '#222222', '#333333', '#444444', '#ffffff'])
  let beside = ''
  places.forEach((x, index) => {
    for (let ms = index * 400; ms < (index + 1) * 400; ms += 10) {
      const below = frameAt(animation, ms).slice(BURST_HEIGHT)
      expect([x, ms, isBlank(below.slice(5, 15).map(row => row.slice(Math.max(0, x + 1), x + 11)))]).toEqual([x, ms, true])
      beside += below.map(row => row.slice(x + 12)).join('')
    }
  })
  expect(/[^.]/.test(beside)).toBe(true)
})

test('the scene of the burst is as long as the longer of the burst and the joy', () => {
  const step = (ms: number): Animation => [{ grid: ['..'], ms }]
  const burstMs = Math.ceil(BURST_MS / TICK_MS) * TICK_MS
  expect([burstMsOf(step(100)), burstMsOf(step(burstMs + 70))]).toEqual([burstMs, burstMs + 70])
})

/** In two colours, so that no scraps beside each other look like one. */
const FISH: Grid = ['.S.', 'SSS', 'SSS', '.R.', 'R.R']

test('particles that are steered fly nose first: up, and down again', () => {
  const { palette } = PLAIN_REACTIONS.burst
  const grids = (isSteered: boolean) => createBurst({ palette, bits: [FISH], way: 'fountain', count: 8, isSteered }, { width: 24, height: skyOver(24) }).map(({ grid }) => grid)
  const down = [...FISH].reverse()
  const steered = grids(true)
  const [firstUp, firstDown] = [steered.findIndex(grid => holds(grid, FISH)), steered.findIndex(grid => holds(grid, down))]
  expect([firstUp >= 0, firstDown > firstUp]).toEqual([true, true])
  expect(steered.findLastIndex(grid => holds(grid, down))).toBeGreaterThan(steered.findLastIndex(grid => holds(grid, FISH)))
  expect(grids(false).some(grid => holds(grid, down))).toBe(false)
})

test('more particles leave fewer scraps', () => {
  const palette = { A: '#111111', B: '#222222', C: '#333333', P: '#444444' }
  // The particles are P and the flash is A, so B is of scraps and of a line of speed that is the same in both.
  const scrapsWith = (count: number) => createBurst({ palette, bits: [['P']], way: 'ring', count }, { width: 24, height: skyOver(24) }).reduce((sum, { grid }) => sum + dotsOf(grid, 'B').length, 0)
  expect(scrapsWith(10)).toBeLessThan(scrapsWith(3))
})

/** A plain creature, for what only a recipe can show. */
const PLAIN = {
  ...dragon,
  palette: { O: '#111111', P: '#222222' },
  half: Array<string>(16).fill('O.........'),
  eye: { x: 4, y: 5 },
  mouthRow: 8,
  gait: 'hop',
  squashRow: 12,
  reactions: PLAIN_REACTIONS,
  signature: [{ ms: 100 }, { ms: 100 }],
  special: { palette: { S: '#444444' }, props: {}, steps: [{ ms: 100 }] },
} as const

test('a grave stands at the foot in the middle, and rising finds it at 0, 0', () => {
  const pet = createCreature({
    ...PLAIN,
    reactions: { ...PLAIN_REACTIONS, palette: { G: '#333333' }, grave: ['GG', 'G ', 'GG', 'GG'], risen: [{ isGone: true, over: [['grave', 0, 0]], ms: 100 }] },
  })
  const standing = pet.animations.grave.at(-1)!.grid
  // On whole characters, so one this narrow is a dot off the middle.
  expect(standing.slice(-4)).toEqual(['GG', 'G.', 'GG', 'GG'].map(row => `${'.'.repeat(8 + SIDE_ROOM)}${row}${'.'.repeat(10 + SIDE_ROOM)}`))
  expect(pet.animations.risen[0].grid).toEqual(standing)
})

test('hurt it makes the face its artist chose, or the one its rows have', () => {
  const mouthOf = (mouth?: Ready<Reactions>['hurt']['mouth']) => {
    const { grid } = createCreature({ ...PLAIN, reactions: { ...PLAIN_REACTIONS, hurt: { mouth } } }).animations.hurt[0]
    const dots = dotsOf(grid, 'M')
    const top = Math.min(...dots.map(({ y }) => y))
    return { high: dots.filter(({ y }) => y === top).map(({ x }) => x), low: dots.filter(({ y }) => y > top).map(({ x }) => x) }
  }
  const widthOf = (xs: readonly number[]) => Math.max(...xs) - Math.min(...xs)
  const [smile, sad] = [mouthOf('smile'), mouthOf('sad')]
  expect(widthOf(smile.high)).toBeGreaterThan(widthOf(smile.low))
  expect(widthOf(sad.high)).toBeLessThan(widthOf(sad.low))
  expect(mouthOf('flat').low).toEqual([])
  expect(mouthOf('open').high.length + mouthOf('open').low.length).toBe(6)
  expect(mouthOf().high).toEqual([])
})

test('colours of the grave may not be taken by the creature, its face or its special scene', () => {
  const withKey = (key: string) => () => createCreature({ ...PLAIN, reactions: { ...PLAIN_REACTIONS, palette: { ...PLAIN_REACTIONS.palette, [key]: '#333333' } } }).animations
  for (const key of ['O', 'E', PAIN, 'S']) expect(withKey(key)).toThrow()
  expect(withKey('Z')).not.toThrow()
  // Its own palette would win over the pain, so its lines would come in another colour.
  expect(() => createCreature({ ...PLAIN, palette: { ...PLAIN.palette, [PAIN]: '#333333' } }).animations).toThrow(/dragon/)
})

test('a grave may not be larger than its creature', () => {
  const withGrave = (width: number, height: number) => () =>
    createCreature({ ...PLAIN, reactions: { ...PLAIN_REACTIONS, palette: { G: '#333333' }, grave: Array<string>(height).fill('G'.repeat(width)) } }).animations
  expect(withGrave(20, 16)).not.toThrow()
  expect(withGrave(21, 16)).toThrow(/dragon/)
  expect(withGrave(20, 17)).toThrow(/dragon/)
})

test('a burst may have the keys of its creature in other colours', () => {
  const confetti = { O: '#aaaaaa', P: '#bbbbbb', E: '#cccccc', S: '#dddddd' }
  const { burst, palette } = createCreature({ ...PLAIN, reactions: { ...PLAIN_REACTIONS, burst: { ...PLAIN_REACTIONS.burst, palette: confetti, bits: [['PP', 'PP']] } } })
  expect(Object.entries(palette).filter(([key, colour]) => burst.palette[key] !== colour)).toEqual([])
  const shown = new Set(burst.animation.flatMap(({ grid }) => grid.slice(0, BURST_HEIGHT).flatMap(row => [...row])).filter(key => key !== EMPTY).map(key => burst.palette[key]))
  expect([...shown].sort()).toEqual(Object.values(confetti))
})

test('a burst with too few colours, or with particles that are large or of no colour, is refused', () => {
  const withBurst = (burst: Partial<Burst>) => () => createCreature({ ...PLAIN, reactions: { ...PLAIN_REACTIONS, burst: { ...PLAIN_REACTIONS.burst, ...burst } } }).animations
  const colours = Object.entries(PLAIN_REACTIONS.burst.palette)
  expect(colours.length).toBeGreaterThan(MIN_COLOURS - 1)
  expect(withBurst({})).not.toThrow()
  expect(withBurst({ palette: Object.fromEntries(colours.slice(0, MIN_COLOURS - 1)), bits: [['S']] })).toThrow(/dragon/)
  expect(withBurst({ bits: [['S'.repeat(MAX_BIT + 1)]] })).toThrow(/dragon/)
  expect(withBurst({ bits: [Array<string>(MAX_BIT + 1).fill('S')] })).toThrow(/dragon/)
  expect(withBurst({ bits: [['S?']] })).toThrow(/dragon/)
})

test('an own act may hide the eyes, as a scene may', () => {
  const steps = [{ eyes: 'none', ms: 100 }, { ms: 100 }] as const
  const { acts, animations } = createCreature({ ...PLAIN, signature: steps, special: { props: {}, steps } })
  const areSeen = (animation: Animation) => animation.map(({ grid }) => dotsOf(grid, 'E').length > 0)
  expect([areSeen(acts.signature), areSeen(animations.special)]).toEqual([[false, true], [false, true]])
})

test('a scene may not name a prop that is not there', () => {
  const steps = [{ over: [['none', 0, 0]], ms: 100 }] as const
  expect(() => createCreature({ ...PLAIN, special: { props: {}, steps } }).animations).toThrow()
  expect(() => createCreature({ ...PLAIN, reactions: { ...PLAIN_REACTIONS, risen: steps } }).animations).toThrow()
})

test('a creature without a second scene plays its first in place of it', () => {
  const { animations } = createCreature(PLAIN)
  expect(animations.encore).toBe(animations.special)
})

test('the colours and props of a second scene are checked as those of the first', () => {
  const encore = (more: object) => () => createCreature({ ...PLAIN, encore: { props: {}, steps: [{ ms: 100 }], ...more } }).animations
  expect(encore({ palette: { S: '#111111' } })).toThrow(/second scene/) // S is of the special scene
  expect(encore({ steps: [{ over: [['none', 0, 0]], ms: 100 }] })).toThrow(/no prop/)
})

/** A plain creature that tells how many times it was drawn. */
function createWatched() {
  let drawn = 0
  const pet = createCreature({
    ...PLAIN,
    // Only drawing reads it.
    get squashRow() {
      drawn += 1
      return PLAIN.squashRow
    },
  })
  return { pet, timesDrawn: () => drawn }
}

test('a creature is drawn when its frames are first asked for, and once', () => {
  const { pet, timesDrawn } = createWatched()
  expect([pet.id, pet.width, pet.height, pet.palette.O, pet.still.length, timesDrawn()]).toEqual(['dragon', 20 + 2 * SIDE_ROOM, 20, '#111111', 20, 0])
  const { animations } = pet
  expect([pet.acts.breathe.length > 0, pet.idles.length > 0, pet.stride.left.length > 0, pet.burst.animation.length > 0]).toEqual([true, true, true, true])
  expect([pet.animations === animations, pet.still === pet.still]).toEqual([true, true])
  expect(timesDrawn()).toBe(1)

  // The same for all there are: none came with its frames already drawn.
  const early = Object.values(CREATURES).filter(creature => ['animations', 'acts', 'idles', 'stride', 'burst'].some(key => Object.getOwnPropertyDescriptor(creature, key)?.get === undefined))
  expect(early.map(({ id }) => id)).toEqual([])
})

test('what is late in a recipe is made when its frames are first drawn, once, and looks the same', () => {
  let made = 0
  const late = <T>(part: T) => () => {
    made += 1
    return part
  }
  const { signature, special } = PLAIN
  const { hurt, grave, risen } = ready(PLAIN_REACTIONS)
  const pet = createCreature({
    ...PLAIN,
    signature: late(signature),
    sad: late({ 2: 'OO........' }),
    special: { ...special, props: late(special.props), steps: late(special.steps) },
    reactions: { ...PLAIN_REACTIONS, hurt: late(hurt), grave: late(grave), props: late({}), risen: late(risen) },
  })
  expect([pet.palette.O, pet.accent, pet.still.length, made]).toEqual(['#111111', dragon.accent, 20, 0])
  expect(pet.animations).toEqual(createCreature({ ...PLAIN, sad: { 2: 'OO........' } }).animations)
  expect(made).toBe(8)
})

test('only the frames of the creature asked for last are kept', () => {
  const [first, second] = [createWatched(), createWatched()]
  const before = first.pet.animations
  // What the list reads of the others takes nothing from the one that is out.
  expect([second.pet.still.length, first.pet.animations === before]).toEqual([20, true])

  expect(second.pet.animations).toEqual(before)
  expect([first.timesDrawn(), second.timesDrawn()]).toEqual([1, 1])
  expect([first.pet.animations === before, first.pet.animations === first.pet.animations]).toEqual([false, true])
  expect([first.timesDrawn(), second.timesDrawn()]).toEqual([2, 1])
})

test('no two creatures share a particle, a grave or a beaten pose', () => {
  // The shape alone: another colour does not make another drawing, nor does a blank.
  const drawingOf = (grid: Grid) => textOf(grid.map(row => row.replace(/ /g, EMPTY).replace(/[^.]/g, '#')))
  const poseOf = (hurt: Ready<Reactions>['hurt']) =>
    Object.entries(hurt).flatMap(([side, rows]) => Object.entries(rows).map(([row, dots]) => `${side} ${row} ${drawingOf([dots])}`)).join('\n')
  const all = Object.keys(OWN).map(id => [id, reactionsOf(id)] as const)
  const drawings = {
    particle: all.flatMap(([id, { burst }]) => burst.bits.map((bit, index) => ({ name: `${id} ${index}`, drawing: drawingOf(bit) }))),
    grave: all.map(([id, { grave }]) => ({ name: id, drawing: drawingOf(grave) })),
    hurt: all.map(([id, { hurt }]) => ({ name: id, drawing: poseOf(hurt) })),
  }
  const twins = Object.entries(drawings).flatMap(([kind, drawn]) =>
    drawn.filter(({ drawing }, index) => drawn.findIndex(other => other.drawing === drawing) !== index).map(({ name }) => `${kind} of ${name}`),
  )
  expect(twins).toEqual([])
  expect(all.filter(([, { hurt }]) => Object.keys({ ...hurt.left, ...hurt.right }).length === 0)).toEqual([])
})
