import { EMPTY } from './creature'
import type { Grid } from './creature'

/** How large the egg is, in dots, and the rows of that kept empty over it, so that it is whole characters. */
const SIZES = {
  /** On its tile in the list of pets. */
  small: { width: 30, height: 32, above: 0 },
  /** The one that is opened. */
  large: { width: 34, height: 36, above: 0 },
} as const

/** The large egg, which cracks. */
const FULL = { width: SIZES.large.width, height: SIZES.large.height - SIZES.large.above }
/** The egg as it was sketched, in which the spots and where the cracks branch are given: every size is drawn from it. */
const SKETCH = { width: 30, height: 38 }
/** The middle and the radius of each spot. */
const SPOTS = [[9, 11, 2], [19, 8, 1.6], [21, 26, 2.3], [8, 28, 1.8], [15, 32, 1.5], [14, 16, 1.2]] as const

/** How far the shell is open, from 0 to 1, how much light comes out of it, and the `seed` by which that flickers. */
export type EggLook = { cracks?: number; light?: number; seed?: number }

/** A number from 0 up to 1 that looks random and is the same for the same `n`. */
export const noise = (n: number): number => {
  const value = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return value - Math.floor(value)
}

/** The row of the crack through the middle of the large egg. */
export const crackAt = (x: number): number => FULL.height / 2 + ([0, -1, -2, -3, -2, -1, 0, 1, 2, 1][x % 10] ?? 0)

const MIDDLE = FULL.width / 2
/** The dots of the cracks, numbered row by row, in the order they come: along the middle from its centre, then branches up and down. */
const CRACKS: readonly number[] = [
  ...Array.from({ length: MIDDLE + 1 }, (_, i) => [MIDDLE + i, MIDDLE - i]).flat().map(x => [x, crackAt(x)]),
  ...([[11, -1], [19, 1], [20, -1], [8, 1]] as const).map(([at, way]) => [Math.round((at * FULL.width) / SKETCH.width), way] as const).flatMap(([from, way]) => [1, 1, 0, -1, -1, 0, 1, 2, 2].map((aside, k) => [from + aside, crackAt(from) + way * (k + 1)] as const)),
].map(([x, y]) => y * FULL.width + x)

/** Within the shell, where nothing is drawn. */
const INSIDE = ' '

/** The egg as it is when whole: the shell and the spots on it, and `INSIDE` in between. */
function drawWhole(size: keyof typeof SIZES): readonly string[][] {
  const { width, height, above } = SIZES[size]
  const rows = height - above
  const isInside = (x: number, y: number) => {
    if (y < 0 || y >= rows) return false
    const t = ((y + 0.5) / rows) * 2 - 1
    return Math.abs(x + 0.5 - width / 2) <= (width / 2) * Math.sqrt(1 - t * t) * (1 + 0.16 * t) * 0.93
  }
  const [across, down] = [SKETCH.width / width, SKETCH.height / rows]
  const keyAt = (x: number, y: number) => {
    if (!isInside(x, y)) return EMPTY
    if (!(isInside(x - 1, y) && isInside(x + 1, y) && isInside(x, y - 1) && isInside(x, y + 1))) return 'S'
    return SPOTS.some(([a, b, radius]) => (x * across - a) ** 2 + (y * down - b) ** 2 <= radius ** 2) ? 'D' : INSIDE
  }
  return Array.from({ length: height }, (_, y) => Array.from({ length: width }, (_, x) => keyAt(x, y - above)))
}

/** Drawn once, as it is the same in every frame. */
const whole: Partial<Record<keyof typeof SIZES, readonly string[][]>> = {}

/**
 * The egg, pointed at the top: its shell is `S`, its spots are `D`, and the light in its
 * cracks is `L`. Only the large one cracks.
 */
export function eggGrid(size: keyof typeof SIZES, { cracks = 0, light = 0, seed = 0 }: EggLook = {}): Grid {
  const { above } = SIZES[size]
  const open = new Set(CRACKS.slice(0, Math.round(cracks * CRACKS.length)))
  const isLit = (x: number, y: number) => light > 0 && noise(x * 7 + y * 131 + seed) < light * 1.6 * Math.exp(-Math.abs(y - crackAt(x)) / 4)
  return (whole[size] ??= drawWhole(size)).map((row, index) => {
    const y = index - above
    return row
      .map((key, x) => {
        if (key === EMPTY || key === 'S') return key
        if (open.has(y * FULL.width + x)) return 'L'
        return key === INSIDE ? (isLit(x, y) ? 'L' : EMPTY) : key
      })
      .join('')
  })
}
