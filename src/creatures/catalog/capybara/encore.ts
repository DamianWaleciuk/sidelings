import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Placed, SceneStep, Special } from '../../model/scene'

const BLANK = '........................'
export const EAR_BACK: HalfRows = { 0: BLANK, 1: '..........OOOO..........', 2: '..OOOOOOOO....OOOO......' }
export const EAR_UP: HalfRows = { 0: '...........OO...........', 1: '..........O..O..........', 2: '..OOOOOOOOO...OOOO......' }

/** Under the weight its head sinks, and the eye with it. */
const SUNK: HalfRows = {
  0: BLANK, 1: BLANK, 2: '..........OO............', 3: '.........O..O...........', 4: '..OOOOOOOO...OOOOO......', 5: '.O................OO....', 6: 'O...................O...', 7: 'D.DD.................O..',
  8: 'DDDD.EEE......D.D.....O.', 9: 'DDD..........D.D.......O', 10: '.O.....................O', 11: '..OO..............OOO..O', 12: '....O.......O....OO...OO', 13: '....O......O...O......OO',
}
const SUNK_EAR: HalfRows = { ...SUNK, 2: BLANK, 3: '..........OOOO..........', 4: '..OOOOOOOO....OOOO......' }
/** Its belly goes out at both ends. */
const HEAVY: HalfRows = {
  ...SUNK, 5: '.O................OOO...', 6: 'O....................O..', 7: 'D.DD..................O.', 8: 'DDDD.EEE......D.D......O', 11: '..O...............OOO..O', 12: '..O.........O....O...O.O', 13: '.O.........O....O......O', 14: '.O......O.....O........O',
  15: '..OOOOOOOOOOOOOOOOOOOOOO',
}
const HEAVY_EAR: HalfRows = { ...HEAVY, 2: BLANK, 3: '..........OOOO..........', 4: '..OOOOOOOO....OOOO......' }
/** As flat as a loaf. The line of its head is higher over the eye, to leave it a character of its own. */
const FLAT: HalfRows = {
  0: BLANK, 1: BLANK, 2: BLANK, 3: BLANK, 4: BLANK, 5: BLANK, 6: BLANK, 7: '....OOOOOOOOOO..........', 8: '..OO..........OOOOOO....', 9: '.O..................OO..', 10: 'O.....................O.', 11: 'D.DD.EEE......D.D......O',
  12: 'DDDD.........D.D.......O', 13: 'DDD...............OOO..O', 14: '.OO.............OO...OOO', 15: '...OOOOOOOOOOOOOOOOOOOOO',
}
const FLAT_EAR: HalfRows = { ...FLAT, 6: '...........OO...........', 7: '....OOOOOOO..O..........' }
/** It has noticed, and that is all. */
const looks = (body: HalfRows): HalfRows => ({ ...body, 8: 'DDDD..EE......D.D.....O.', 9: 'DDD...EE.....D.D.......O' })
/** The same under the tower: an eye for the large one, and no more. */
const peeks = (body: HalfRows): HalfRows => ({ ...body, 10: 'O.....EE..............O.', 11: 'D.DD..EE......D.D......O' })

/** A bird that sits, one with its wings up and one with its wings down, all in one colour. */
const SITS: Grid = ['...RRR..', 'AAR RRR.', '..RRRRRR', '..RRRRR.']
const UP: Grid = ['.....RRR', '...RRRR.', 'AAR RR..', '..RRRRRR']
const DOWN: Grid = ['...RR...', 'AAR RRRR', '..RRRRR.', '....RRR.']
const dyed = (bird: Grid, key: string): Grid => bird.map(row => row.replaceAll('R', key))

const props = () => ({
  red: SITS, redUp: UP, redDown: DOWN,
  blue: dyed(SITS, 'U'), blueUp: dyed(UP, 'U'), blueDown: dyed(DOWN, 'U'),
  green: dyed(SITS, 'G'), greenUp: dyed(UP, 'G'), greenDown: dyed(DOWN, 'G'),
  pelican: ['....IIII........', '...II III.......', 'AAAIIIIII.....II', 'AAAAIIII....IIII', 'AAAAIIIIIIIIIIII', '.AAA.IIIIIIIIII.', '..AA.IIIIIIIII..', '......IIIIIII...'],
  pelicanUp: ['....IIII...IIIII', '...II IIIIIIIII.', 'AAAIIIIIIIIII...', 'AAAAIIIIIIIIIIII', 'AAAAIIIIIIIIIII.', '.AAA..IIIIIII...', '..AA....A..A....', '.......AA.AA....'],
  feathers: ['.II.............UU..', 'II......GG.....UU...', '.......GG...........', '...RR..........II...', '..RR............II..'],
  feathersLow: ['......GG............', '.UU....GG......RR...', '..UU..........RR....', '..........II........', '...........II.......'],
  feather: ['..II', '.II.', 'II..'],
  egg: ['.XX.', 'XXXX', 'XXXX', '.XX.'],
  cracked: ['.XX.', 'XX.X', 'X.XX', '.XX.'],
  hatching: ['..YY..', 'X.YY.X', 'XXYYXX', '.XYYX.'],
  chick: ['.YYY..', 'AY YY.', '.YYYYY', '.YYYY.'],
  chickUp: ['...YYY', 'AY YY.', '.YYYY.', '......'],
} satisfies Special['props'])

const bends = (left: HalfRows, over: readonly Placed[], ms: number, lift = 0): SceneStep => ({ left, eyes: 'none', lift, over, ms })
/** Seen from higher up, as the tower has no more room: `high` to its top, else to the face under it. Each bird is so many dots aside. */
const tower = (left: HalfRows, [pelican, green, blue, red]: readonly [number, number, number, number], ms: number, high = 0): SceneStep =>
  bends(left, [['pelican', pelican, high - 4], ['green', 2 + green, high + 4], ['blue', 2 + blue, high + 8, 'flip'], ['red', 2 + red, high + 12]], ms, -4 - high)

/** A bird lands on its head, and one on that one, until they are a tower and it is a loaf. It does not turn its head. */
export const ENCORE: Special = {
  palette: { R: '#ff6b6b', U: '#6f9bff', G: '#7fcf6a', I: '#ff9ecb', X: '#fff1d6', Y: '#ffe04d' },
  props,
  steps: () => [
    { eyes: 'boredLeft', over: [['redUp', 18, 0]], ms: 120 },
    { left: EAR_UP, eyes: 'boredLeft', over: [['redDown', 10, 0]], ms: 120 },
    bends(SUNK_EAR, [['red', 2, 4]], 120),
    bends(SUNK, [['red', 2, 4], ['blueUp', 18, 0]], 160),
    bends(SUNK_EAR, [['red', 2, 4], ['blueDown', 10, 0]], 100),
    bends(HEAVY_EAR, [['red', 2, 4], ['blue', 2, 0, 'flip']], 120),
    bends(HEAVY, [['red', 4, 4], ['blue', 2, 0, 'flip'], ['greenUp', 18, 0]], 160),
    bends(HEAVY_EAR, [['red', 2, 4], ['blue', 2, 0, 'flip'], ['greenDown', 12, 0]], 100),
    bends(FLAT, [['green', 2, 0], ['blue', 2, 4, 'flip'], ['red', 2, 8]], 160),
    bends(FLAT_EAR, [['green', 0, 0], ['blue', 2, 4, 'flip'], ['red', 4, 8]], 160),
    // And a large one.
    bends(peeks(FLAT), [['pelicanUp', 12, 0], ['green', 2, 4], ['blue', 2, 8, 'flip'], ['red', 2, 12]], 120, -4),
    bends(FLAT_EAR, [['pelicanUp', 6, -2], ['green', 2, 8], ['blue', 2, 12, 'flip'], ['red', 2, 16]], 120, -8),
    tower(FLAT, [0, 0, 0, 0], 200, 4),
    tower(peeks(FLAT_EAR), [-2, 0, 2, 0], 240),
    tower(peeks(FLAT), [4, 2, 0, 0], 160),
    tower(FLAT_EAR, [-2, -2, 0, 2], 120, 4),
    tower(peeks(FLAT), [8, 4, 2, 0], 120),
    bends(peeks(FLAT_EAR), [['pelicanUp', 12, 4, 'flip'], ['greenUp', 12, -2], ['blueUp', -2, 4], ['redDown', 4, 10]], 100, -4),
    bends(HEAVY, [['pelicanUp', 16, 0, 'flip'], ['blueDown', -4, 0], ['redUp', 6, 0]], 100),
    { left: EAR_UP, eyes: 'boredLeft', over: [['feathers', 4, 0]], ms: 120 },
    { left: EAR_BACK, eyes: 'boredLeft', over: [['feathersLow', 4, 0]], ms: 120 },
    // One of them has left something.
    { left: EAR_UP, eyes: 'boredLeft', over: [['egg', 4, 0], ['feathersLow', 4, 16]], ms: 120 },
    bends(SUNK_EAR, [['egg', 4, 4]], 160),
    bends(SUNK, [['cracked', 6, 4]], 160),
    bends(SUNK_EAR, [['cracked', 4, 4]], 120),
    bends(looks(SUNK), [['hatching', 2, 4]], 240),
    bends(looks(SUNK_EAR), [['chick', 2, 4]], 240),
    bends(SUNK, [['chick', 2, 4, 'flip']], 160),
    { left: EAR_BACK, eyes: 'boredLeft', over: [['chickUp', 10, 0, 'flip']], ms: 120 },
    { left: EAR_UP, eyes: 'boredLeft', over: [['chickUp', 20, 0, 'flip'], ['feather', 4, 0]], ms: 120 },
    // Right on its nose.
    { eyes: 'left', over: [['feather', 0, 4]], ms: 240 },
    { left: EAR_BACK, eyes: 'closed', over: [['feather', -2, 17]], ms: 240 },
    { ms: 160 },
  ],
}
