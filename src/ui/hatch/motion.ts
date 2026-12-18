import { noise } from '../../creatures/model/egg'

// How all moves as an egg opens, the same on every surface. The numbers are those of the
// sketch the owner chose, which is 200 by 112 dots with everything twice as large.

const clamp = (value: number) => Math.max(0, Math.min(1, value))

export const SKETCH = {
  width: 200,
  height: 112,
  floor: 88,
  /** The middle of the rays and the flash, over the floor. */
  centre: 36,
} as const

/** Each round of shaking: when it begins, how long it is and how hard. */
const SHAKES = [[300, 900, 0.04], [1_700, 1_000, 0.08], [3_200, 1_100, 0.12], [4_800, 1_350, 0.18]] as const

/** How far the egg leans, as a share of the height over the floor, and how far it is off the floor, in dots. */
export function shakeAt(ms: number): { lean: number; lift: number } {
  const shake = SHAKES.find(([from, long]) => ms > from && ms < from + long)
  const lean = shake === undefined ? 0 : Math.sin((ms - shake[0]) / (46 - shake[2] * 90)) * shake[2]
  return { lean, lift: Math.abs(lean) * 24 }
}

/** An egg nobody has clicked yet rocks a little now and then. */
export const ROCKING = { every: 2_600, ms: 420 } as const
export const rockAt = (ms: number): number => (ms % ROCKING.every < ROCKING.ms ? Math.sin((ms % ROCKING.every) / 42) * 0.05 : 0)

/** How far it is cracked, and how much light comes out, from 0 to 1. */
export const cracksAt = (ms: number): number => (ms < 900 ? 0 : ms < 2_400 ? 0.1 : ms < 3_900 ? 0.3 : ms < 4_800 ? 0.52 : clamp(0.52 + ((ms - 4_800) / 1_300) * 0.48))
export const lightAt = (ms: number): number => clamp((ms - 1_700) / 4_500) * 0.36

/** The rays come while the egg still shakes. */
export const RAYS_FROM_MS = 4_000
export const raysAt = (ms: number): number => (ms > RAYS_FROM_MS ? clamp((ms - 3_600) / 2_700) : 0)
/** At the end they go out, but round those with this many stars. */
export const RARE = 4
export const FADED_MS = 2_400
export const fadingAt = (ms: number): number => (ms < FADED_MS ? clamp(1.6 - ms / 1_500) : 0)

export const RAYS = {
  count: 28,
  from: 20,
  step: 2.4,
  /** They are so much flatter than a circle. */
  flat: 0.8,
  /** Radians, and dots outwards, in a ms. */
  turning: 0.00025,
  flowing: 0.04,
} as const
/** How likely a dot is so far from the middle: thinner and thinner towards it. */
export function rayDensity(radius: number): number {
  const near = clamp((radius - 24) / 66)
  return 0.68 * near * near * (3 - 2 * near)
}

export const FLASH_MS = 400
export const CONFETTI_MS = 3_600
/** For so long the scraps fly aside, and then only down. */
export const ASIDE_MS = 1_400
/** How a scrap flies from over the floor, in dots and seconds; all of them fall alike. */
export const FALL = 46
export const SCRAPS_FROM = 28
export const scrapsOf = (rarity: number): { aside: number; up: number }[] =>
  Array.from({ length: 26 + rarity * 22 }, (_, scrap) => ({ aside: (noise(scrap) - 0.5) * 150, up: 40 + noise(scrap + 50) * 80 }))

/** Once so far into the last part, the stars and the name are there; the last star hops. */
export const NAME_MS = 600
export const STAR_HOP = { ms: 300, dots: 3 } as const
export const STAR = ['...X...', '...X...', 'XXXXXXX', '.XXXXX.', '..XXX..', '.XX.XX.', '.X...X.'] as const
/** From one star to the next, in dots, and from their top to the pet. */
export const STAR_PITCH = 11
export const STAR_ROOM = 16
/** How far left of the middle a row of so many stars begins, in dots. */
export const starsAside = (count: number): number => Math.floor(((count - 1) * STAR_PITCH + STAR[0].length) / 2)
/** The last shadow blinks at this pace. */
export const BLINK_MS = 80
