import { HARD_SPACE } from '../../text-width'
import { EMPTY } from './creature'
import type { Grid, Palette } from './creature'

/** A braille character holds a block of dots this size. */
export const CELL_WIDTH = 2
export const CELL_HEIGHT = 4
/** Blank dots on either side of every frame of a creature, so that it can shake and rock without losing a side. */
export const SIDE_ROOM = CELL_WIDTH

export const BRAILLE_BASE = 0x2800
/** The bit of each dot, by row and then column, as Unicode numbers them. */
export const DOT_BITS = [
  [0x01, 0x08],
  [0x02, 0x10],
  [0x04, 0x20],
  [0x40, 0x80],
] as const

/** Neighbouring cells of one colour, drawn as one text. */
export type Run = { text: string; color?: string; background?: string }

/** The key most dots of a cell have; the first one met wins a tie. */
function mostCommon(keys: readonly string[]): string | undefined {
  const counts = new Map<string, number>()
  for (const key of keys) counts.set(key, (counts.get(key) ?? 0) + 1)
  return [...counts].reduce<[string, number] | undefined>((best, entry) => (best && best[1] >= entry[1] ? best : entry), undefined)?.[0]
}

/** One character has one colour, so a cell takes the colour most of its dots ask for. Plain loops, as a large scene has thousands of cells in every frame. */
function cellAt(rows: readonly (string | undefined)[], palette: Palette, left: number): Run {
  let bits = 0
  let first: string | undefined
  /** All keys, once there are two of them. */
  let mixed: string[] | undefined
  let count = 0
  for (let dy = 0; dy < CELL_HEIGHT; dy += 1) {
    for (let dx = 0; dx < CELL_WIDTH; dx += 1) {
      const key = rows[dy]?.[left + dx] ?? EMPTY
      if (key === EMPTY) continue
      bits |= DOT_BITS[dy]![dx]!
      first ??= key
      if (mixed === undefined && key !== first) mixed = Array<string>(count).fill(first)
      mixed?.push(key)
      count += 1
    }
  }
  const key = mixed === undefined ? first : mostCommon(mixed)
  // Not an empty braille cell: some fonts draw that one as faint circles.
  return key === undefined ? { text: HARD_SPACE } : { text: String.fromCharCode(BRAILLE_BASE + bits), color: palette[key] }
}

/** Turns a grid of dots into lines of coloured braille characters. */
export function paint(grid: Grid, palette: Palette): Run[][] {
  const lines: Run[][] = []
  for (let top = 0; top < grid.length; top += CELL_HEIGHT) {
    const runs: Run[] = []
    const rows = grid.slice(top, top + CELL_HEIGHT)
    const width = rows[0]?.length ?? 0
    for (let left = 0; left < width; left += CELL_WIDTH) {
      const cell = cellAt(rows, palette, left)
      const last = runs.at(-1)
      if (last && last.color === cell.color) last.text += cell.text
      else runs.push(cell)
    }
    lines.push(runs)
  }
  return lines
}

/** One character for two dots above each other: half blocks, which leave no gaps between lines as braille does in most fonts. */
function blockAt(upper: string | undefined, lower: string | undefined): Run {
  if (upper === undefined) return lower === undefined ? { text: HARD_SPACE } : { text: '▄', color: lower }
  if (upper === lower) return { text: '█', color: upper }
  return lower === undefined ? { text: '▀', color: upper } : { text: '▀', color: upper, background: lower }
}

/** How many times larger a drawing in solid blocks is. */
export const SOLID_SCALE = 2

/** As `paint`, but in solid blocks, `SOLID_SCALE` times as wide and as high. */
export function paintSolid(grid: Grid, palette: Palette): Run[][] {
  const colourAt = (x: number, y: number) => {
    const key = grid[y]?.[x] ?? EMPTY
    return key === EMPTY ? undefined : palette[key]
  }
  const lines: Run[][] = []
  for (let top = 0; top < grid.length; top += 2) {
    const runs: Run[] = []
    for (let x = 0; x < (grid[top]?.length ?? 0); x += 1) {
      const cell = blockAt(colourAt(x, top), colourAt(x, top + 1))
      const last = runs.at(-1)
      if (last && last.color === cell.color && last.background === cell.background) last.text += cell.text
      else runs.push(cell)
    }
    lines.push(runs)
  }
  return lines
}

/** The same drawing with every dot a square of `scale` by `scale` dots. */
export const enlarge = (grid: Grid, scale: number): Grid =>
  scale === 1 ? grid : grid.flatMap(row => Array.from({ length: scale }, () => row.replace(/./g, dot => dot.repeat(scale))))
