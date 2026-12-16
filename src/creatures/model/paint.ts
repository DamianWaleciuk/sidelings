import { EMPTY } from './creature'
import type { Grid, Palette } from './creature'

/** A braille character holds a block of dots this size. */
export const CELL_WIDTH = 2
export const CELL_HEIGHT = 4

export const BRAILLE_BASE = 0x2800
/** The bit of each dot, by row and then column, as Unicode numbers them. */
export const DOT_BITS = [
  [0x01, 0x08],
  [0x02, 0x10],
  [0x04, 0x20],
  [0x40, 0x80],
] as const

/** Neighbouring cells of one colour, drawn as one text. */
export type Run = { text: string; color?: string }

/** The key most dots of a cell have; the first one met wins a tie. */
function mostCommon(keys: readonly string[]): string | undefined {
  const counts = new Map<string, number>()
  for (const key of keys) counts.set(key, (counts.get(key) ?? 0) + 1)
  return [...counts].reduce<[string, number] | undefined>((best, entry) => (best && best[1] >= entry[1] ? best : entry), undefined)?.[0]
}

/** One character has one colour, so a cell takes the colour most of its dots ask for. */
function cellAt(grid: Grid, palette: Palette, left: number, top: number): Run {
  let bits = 0
  const keys: string[] = []
  DOT_BITS.forEach((row, dy) =>
    row.forEach((bit, dx) => {
      const key = grid[top + dy]?.[left + dx] ?? EMPTY
      if (key === EMPTY) return
      bits |= bit
      keys.push(key)
    }),
  )
  const key = mostCommon(keys)
  // A plain space, not an empty braille cell: some fonts draw that one as faint circles.
  return key === undefined ? { text: ' ' } : { text: String.fromCharCode(BRAILLE_BASE + bits), color: palette[key] }
}

/** Turns a grid of dots into lines of coloured braille characters. */
export function paint(grid: Grid, palette: Palette): Run[][] {
  const lines: Run[][] = []
  for (let top = 0; top < grid.length; top += CELL_HEIGHT) {
    const runs: Run[] = []
    for (let left = 0; left < (grid[top]?.length ?? 0); left += CELL_WIDTH) {
      const cell = cellAt(grid, palette, left, top)
      const last = runs.at(-1)
      if (last && last.color === cell.color) last.text += cell.text
      else runs.push(cell)
    }
    lines.push(runs)
  }
  return lines
}

/** The same drawing with every dot a square of `scale` by `scale` dots. */
export const enlarge = (grid: Grid, scale: number): Grid =>
  scale === 1 ? grid : grid.flatMap(row => Array.from({ length: scale }, () => row.replace(/./g, dot => dot.repeat(scale))))
