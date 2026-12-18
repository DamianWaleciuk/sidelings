import { CREATURES } from '../../creatures/catalog'
import { momentAt } from '../../creatures/model/animation'
import { EMPTY } from '../../creatures/model/creature'
import type { Creature, Grid, Palette } from '../../creatures/model/creature'
import { eggGrid, noise } from '../../creatures/model/egg'
import { OPENING_MS, SPIN, TELL_MS, hatchAt } from '../../creatures/model/hatch-timeline'
import { CELL_HEIGHT, CELL_WIDTH } from '../../creatures/model/paint'
import { MOST_STARS } from '../../pet/nature'
import { COLOURS, CONFETTI, EGG, HATCH, TIERS } from '../styles/theme'
import { ASIDE_MS, BLINK_MS, CONFETTI_MS, FALL, FLASH_MS, NAME_MS, RARE, RAYS, SCRAPS_FROM, SKETCH, STAR, STAR_HOP, STAR_PITCH, STAR_ROOM, cracksAt, fadingAt, lightAt, rayDensity, raysAt, rockAt, scrapsOf, shakeAt } from './motion'
import { shadowIndex, shadowOf } from './shadow'

// The opening of an egg as dots, for any size of screen.

/** The keys of what is no creature's, whose own are capitals. */
const KEYS = { rays: 'r', light: 'l', shadow: 's', tier: 't', star: 'x', missing: 'm', confetti: ['a', 'b', 'c', 'd', 'e'] } as const

export type Scene = {
  creature: Creature
  /** Of the whole catalog, with that of the creature at `target`. */
  shadows: readonly Grid[]
  target: number
  /** In dots, whole characters. */
  width: number
  height: number
  scale: 1 | 2
  /** The clock of the rays, in ms, which never jumps: they turn on evenly from one part to the next. */
  turn: number
}

/** The highest frame of any creature, in dots: Wolfit's. */
const TALLEST = Math.max(...Object.values(CREATURES).map(creature => creature.height))

/** The row of dots everything stands on: where a row of characters ends, and low enough in a small window that the tallest creature and its shadow stand there whole. */
export const floorOf = (height: number): number =>
  Math.min(height, Math.max(TALLEST, Math.round((height * SKETCH.floor) / SKETCH.height / CELL_HEIGHT) * CELL_HEIGHT))

/** The dots of one picture, and what is drawn on them. */
function createCanvas({ width, height, scale }: Pick<Scene, 'width' | 'height' | 'scale'>) {
  const keys = new Array<string>(width * height).fill(EMPTY)
  const floor = floorOf(height)
  /** Against the sketch. */
  const size = scale / 2
  const [middleX, middleY] = [width / 2, floor - SKETCH.centre * size]

  const set = (x: number, y: number, key: string) => {
    const [column, row] = [Math.round(x), Math.round(y)]
    if (column >= 0 && row >= 0 && column < width && row < height) keys[row * width + column] = key
  }
  const setLarge = (x: number, y: number, key: string) => {
    for (let down = 0; down < scale; down += 1) for (let across = 0; across < scale; across += 1) set(x + across, y + down, key)
  }

  return {
    toGrid: (): Grid => Array.from({ length: height }, (_, y) => keys.slice(y * width, (y + 1) * width).join('')),
    /** Puts a drawing on the floor, in the middle. It covers what is behind its shape, and nothing beside it. */
    stand(grid: Grid, { keyOf = key => key, lean = 0, lift = 0 }: { keyOf?: (key: string) => string; lean?: number; lift?: number } = {}) {
      const left = Math.round((width - (grid[0]?.length ?? 0) * scale) / 2 / CELL_WIDTH) * CELL_WIDTH
      const top = floor - grid.length * scale - Math.round(lift * size)
      shadowOf(grid).forEach((row, y) => {
        const aside = Math.round(lean * (grid.length - y) * size)
        for (let x = 0; x < row.length; x += 1) {
          if (row[x] === EMPTY) continue
          const key = grid[y]?.[x] ?? EMPTY
          setLarge(left + x * scale + aside, top + y * scale, key === EMPTY ? EMPTY : keyOf(key))
        }
      })
    },
    /** Over the whole screen, thinner and thinner towards the middle. */
    rays(power: number, key: string, turn: number) {
      if (power <= 0) return
      const reach = Math.hypot(middleX, Math.max(middleY, height - middleY) / RAYS.flat)
      for (let ray = 0; ray < RAYS.count; ray += 1) {
        const angle = (ray / RAYS.count) * Math.PI * 2 + turn * RAYS.turning
        for (let r = RAYS.from * size; r < reach; r += RAYS.step) {
          if (noise(ray * 91 + Math.floor(r - turn * RAYS.flowing)) < rayDensity(r / size) * power) set(middleX + Math.cos(angle) * r, middleY + Math.sin(angle) * r * RAYS.flat, key)
        }
      }
    },
    /** A ring of light that runs out from the middle, as `done` goes from 0 to 1. */
    flash(done: number, key: string) {
      const radius = done * 1.25 * middleX
      for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
          const from = radius - Math.hypot(x - middleX, (y - middleY) * 1.2)
          if (from > 0 && from < 46 && noise(x * 13 + y * 197) < 0.8 - from / 60) keys[y * width + x] = key
        }
      }
    },
    confetti(ms: number, rarity: number) {
      const seconds = ms / 1_000
      scrapsOf(rarity).forEach(({ aside, up }, scrap) => {
        const x = aside * Math.min(seconds, ASIDE_MS / 1_000) + Math.sin(seconds * 5 + scrap) * 2
        const y = -SCRAPS_FROM - up * seconds + FALL * seconds * seconds
        setLarge(middleX + x * size, floor + y * size, KEYS.confetti[scrap % KEYS.confetti.length]!)
      })
    },
    /** In a row over a pet so high; the last of them has just hopped as high as `pop`, from 1 to 0. */
    stars(count: number, petHeight: number, pop: number) {
      const top = Math.max(0, floor - petHeight * scale - STAR_ROOM)
      const left = middleX - Math.floor((MOST_STARS * STAR_PITCH) / 2)
      for (let star = 0; star < MOST_STARS; star += 1) {
        const hop = star === count - 1 ? Math.round(pop * STAR_HOP.dots) : 0
        STAR.forEach((row, y) => [...row].forEach((dot, x) => dot === 'X' && set(left + star * STAR_PITCH + x, top + y - hop, star < count ? KEYS.star : KEYS.missing)))
      }
    },
  }
}

type Canvas = ReturnType<typeof createCanvas>

/** The egg before it is clicked. It rocks a little now and then, unless it `isStill`. */
export function restingEggAt(ms: number, size: Pick<Scene, 'width' | 'height' | 'scale'>, isStill = false): { grid: Grid; palette: Palette } {
  const canvas = createCanvas(size)
  canvas.stand(eggGrid('large'), { lean: isStill ? 0 : rockAt(ms) })
  return { grid: canvas.toGrid(), palette: EGG }
}

/** Four rounds of shaking, each harder, with a held breath between them. */
function drawOpening(canvas: Canvas, ms: number, turn: number): void {
  canvas.rays(raysAt(ms), KEYS.rays, turn)
  canvas.stand(eggGrid('large', { cracks: cracksAt(ms), light: lightAt(ms), seed: Math.floor(ms / 120) }), shakeAt(ms))
}

/** The creature in its joy, with its stars. */
function drawShown(canvas: Canvas, ms: number, creature: Creature, turn: number): void {
  canvas.rays(creature.rarity >= RARE ? 1 : fadingAt(ms), KEYS.rays, turn)
  canvas.stand(momentAt(creature.animations.happy, ms).step.grid)
  if (ms < CONFETTI_MS) canvas.confetti(ms, creature.rarity)
  if (ms < FLASH_MS) canvas.flash(ms / FLASH_MS, KEYS.rays)
  if (ms > NAME_MS) canvas.stars(creature.rarity, creature.height, Math.max(0, 1 - (ms - NAME_MS) / STAR_HOP.ms))
}

/** The picture `ms` after the click. Until the last shadow blinks nothing in it tells how rare the creature is, and until the end not which it is. */
export function sceneAt(ms: number, { creature, shadows, target, turn, ...size }: Scene): { grid: Grid; palette: Palette } {
  const canvas = createCanvas(size)
  const moment = hatchAt(ms)
  const tier = TIERS[creature.rarity]

  if (moment.part === 'opening') {
    drawOpening(canvas, moment.ms, turn)
    return { grid: canvas.toGrid(), palette: { ...EGG, [KEYS.rays]: EGG.L } }
  }
  if (moment.part === 'shown') {
    drawShown(canvas, moment.ms, creature, turn)
    const scraps = Object.fromEntries(KEYS.confetti.map((key, index) => [key, CONFETTI[index]!]))
    return { grid: canvas.toGrid(), palette: { ...creature.palette, ...scraps, [KEYS.rays]: tier, [KEYS.star]: COLOURS.star, [KEYS.missing]: COLOURS.missing } }
  }
  const { spin = 0 } = moment
  const isTold = moment.part === 'holding' && moment.ms > TELL_MS
  canvas.rays(1, KEYS.rays, turn)
  canvas.stand(shadows[shadowIndex(target, SPIN.length - spin, shadows.length)] ?? [], { keyOf: () => (isTold && Math.floor(moment.ms / BLINK_MS) % 2 === 1 ? KEYS.tier : KEYS.shadow) })
  if (ms - OPENING_MS < FLASH_MS) canvas.flash((ms - OPENING_MS) / FLASH_MS, KEYS.light)
  return { grid: canvas.toGrid(), palette: { [KEYS.rays]: isTold ? tier : HATCH.rays, [KEYS.shadow]: HATCH.shadow, [KEYS.tier]: tier, [KEYS.light]: EGG.L } }
}
