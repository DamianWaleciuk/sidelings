import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'

const BAND = ['X...', 'XX..', 'X.X.', '.XXX']
const FLARED = ['X...', 'X...', '.XX.', '..XX']
const KNOTTED = ['X.XX', 'XXX.', '.X.X', 'XX..']

const TAIL_ROWS = [8, 12, 16, 20] as const
const TAIL_KEYS = ['A', 'R', 'A', 'R'] as const

const withTails = (rows: string[], shapes: readonly (readonly string[])[]): string[] => {
  const out = [...rows]
  TAIL_ROWS.forEach((top, tail) => {
    const shape = shapes[tail] ?? BAND
    for (let row = 0; row < 4; row += 1) out[top + row] = shape[row]!.replaceAll('X', TAIL_KEYS[tail]!) + out[top + row]!.slice(4)
  })
  return out
}

const BODY = [
  '....O........R',
  '....OO......R.',
  '...OKO......R.',
  '...OKKO....R..',
  '...OKKKO...R..',
  '...OKKKO..R...',
  '...OKKKKO.R...',
  '...OKKKKO.R...',
  '....O...OOOOOO',
  '....O.KK......',
  '....O.KK......',
  '....O..K......',
  '....O.........',
  '.....O........',
  '....O.........',
  '.....O........',
  '.....O......NN',
  '......O.......',
  '.......O...M.M',
  '........OO..M.',
  '.....O....OOOO',
  '.....O...O....',
  '.....O...O....',
  '....OOOOOOOOOO',
]

export const HALF: Grid = withTails(BODY, [])

const rowsOf = (grid: readonly string[], from: number, to: number): HalfRows =>
  Object.fromEntries(grid.slice(from, to).map((row, at) => [from + at, row]))

const flared = (which: readonly number[]) => withTails(BODY, TAIL_ROWS.map((_, tail) => (which.includes(tail) ? FLARED : BAND)))

/** One side tail at a time curls up, then all of them. */
const curl = (tail: number): HalfRows => rowsOf(flared([tail]), 8, 24)
export const WAVE = [curl(0), curl(1), curl(2), curl(3)] as const
export const TAILS_UP: HalfRows = rowsOf(flared([0, 1, 2, 3]), 8, 24)

export const TAILS_KNOTTED: HalfRows = rowsOf(withTails(BODY, [KNOTTED, BAND, KNOTTED, BAND]), 8, 24)

export const EAR_FLICK: HalfRows = {
  0: '.............R',
  1: '...OOO......R.',
  2: '...OKKO.....R.',
  3: '...OKKO....R..',
}

export const EARS_DOWN: HalfRows = {
  0: '..............',
  1: '..............',
  2: '..............',
  3: '..............',
  4: '.OOOO.........',
  5: '.OKKKOOO......',
  6: '..OKKKKKOO....',
  7: '....OOOOOO....',
}
