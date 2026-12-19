import { CLEAR } from '../../model/scene'
import { WINGS_UP } from './special'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Placed, Special } from '../../model/scene'

/** The wings on their way down. */
const WINGS_HALF: HalfRows = {
  0: '......H.......', 1: '......H......H', 2: '......HH.H..HH', 3: '......HHHH..HH', 4: 'WWW.....OOOOOO', 5: 'WWWWW.OO......', 6: 'WWWWWWO.......', 7: 'WWWWWWO.......',
  8: 'WWWWWWO.......', 9: 'WWWWWWO.....N.', 10: 'WW.WWWOO......', 11: 'W..WW..O....NN', 12: 'W....OOO..NN..', 13: '....O...O.....', 14: '....O....OOOOO',
}
/** The wings hang, and the horns with them. */
const WINGS_LIMP: HalfRows = {
  0: '..............', 1: '.............H', 2: '............HH', 3: '..HH.....H..HH', 4: '.HHHHH..OOOOOO', 5: 'HH..HHOO......', 6: 'H....HO.......', 7: '......O.......',
  8: '.....OO.......', 9: '....O.......N.', 10: 'W....OO.......', 11: 'WW.....O....NN', 12: 'WWW..OOO..NN..', 13: 'WWWWO...O.....', 14: 'WWWWO....OOOOO', 15: 'W.W.O.........',
}
/** A wing held behind its back, as the place beside it is needed. */
const WING_BEHIND: HalfRows = { 6: '.....HO.......', 7: '......O.......', 8: '.....OO.......', 9: '....O.......N.', 10: '.....OO.......', 11: '.......O....NN', 12: '.....OOO..NN..', 13: '....O...O.....', 14: '....O....OOOOO' }
/** The tail has come round to the front, with its point up. */
const TAIL: HalfRows = {
  6: '.O...HO.......', 7: '.O....O.......', 8: 'OOO..OO.......', 9: 'OOO.O.......N.', 10: '.O...OO.......', 11: '.O.....O....NN', 12: 'OO...OOO..NN..',
  13: '.O..O...O.....', 14: 'OO..O....OOOOO', 15: '.OO.O.........', 16: '..OO......PPPP', 17: '..OO.OO.......',
}
/** A foot is up: there is nothing under it. */
const FOOT_UP: HalfRows = { ...WINGS_HALF, 14: 'OOO.O....OOOOO', 15: 'O.OOO.........', 16: 'OO........PPPP', 17: '.OOOOO........', 18: '.....O....PPPP', 19: '......OOOOPPPP' }
/** It boils, and it comes out of the nose. */
const STEAM: HalfRows = {
  ...WINGS_LIMP, 8: '.SS..OO.......', 9: 'SSSSO.......N.', 10: 'SSSS.OO.......', 11: '.SS....O....NN', 12: '.....OOO..NN..', 13: 'SS..O...O.....', 14: 'SS..O....OOOOO', 15: '....O.........',
}

const COIN: Grid = ['.CC.', 'CCCC', 'CCCC', '.CC.']
const props = () => ({
  coin: COIN.map(row => row.replaceAll('.', CLEAR)),
  /** Where one should be. */
  gap: [' DD ', 'D  D', 'D  D', ' DD '],
  /** Its feet are behind the row it has laid them in. */
  floor: Array<string>(4).fill(CLEAR.repeat(32)),
  rain: ['..CC......CC........CC......CC..', '.CCCC....CCCC......CCCC....CCCC.', '.CCCC....CCCC......CCCC....CCCC.', '..CC......CC........CC......CC..'],
  query: [' QQQ ', 'QQ QQ', '   QQ', '  QQ ', '  QQ ', '     ', '  QQ ', '  QQ '],
  glint: ['Q..........Q', '.Q........Q.', '............', 'QQ........QQ'],
  glow: ['..Q......Q..', '...Q....Q...', 'QQ........QQ', '............'],
  puff: ['.SS.', 'SSSS', 'SSSS', '.SS.'],
} satisfies Special['props'])

const both = (rows: HalfRows) => ({ left: rows, right: rows })
/** Four coins in a row, and the place of the fifth. The one it counts hops. */
const hoard = (counted?: number): Placed[] => [
  ['floor', -2, 20],
  ...[0, 1, 2, 3].map((at): Placed => ['coin', at * 6, at === counted ? 16 : 20]),
  ['gap', 24, 20],
]
const thrown = (high: number): Placed[] => [['coin', -2, high], ['coin', 4, high + 4], ['coin', 20, high + 4], ['coin', 26, high]]
const LOST: Placed = ['coin', 12, 20]

/** Counts its hoard and one coin is not there. It looks everywhere and flies into a rage, and that is how it comes to light: the dragon sat on it. */
export const ENCORE: Special = {
  palette: { C: '#ffb02e', D: '#7d879c', Q: '#fff3c4' },
  props,
  steps: () => [
    { left: TAIL, eyes: 'left', over: [['rain', -2, 0]], ms: 100 },
    { ...both(WINGS_UP), eyes: 'smiling', over: [['rain', -2, 16]], ms: 100 },
    { ...both(WINGS_UP), eyes: 'smiling', over: hoard(), ms: 200 },
    // One, two, three, four.
    { left: TAIL, right: WINGS_HALF, eyes: 'left', over: hoard(0), ms: 120 },
    { ...both(WINGS_HALF), eyes: 'left', over: hoard(1), ms: 120 },
    { left: WINGS_HALF, eyes: 'right', over: hoard(2), ms: 120 },
    { right: TAIL, eyes: 'right', over: hoard(3), ms: 120 },
    { right: WING_BEHIND, eyes: 'right', over: [...hoard(), ['query', 24, 12]], ms: 200 },
    { left: WINGS_LIMP, right: WING_BEHIND, x: -4, over: [...hoard(), ['query', 24, 11]], ms: 200 },
    // Again, and quickly.
    { left: TAIL, right: WINGS_LIMP, eyes: 'left', x: -2, over: hoard(0), ms: 80 },
    { ...both(WINGS_UP), eyes: 'left', x: -2, over: hoard(1), ms: 80 },
    { left: WINGS_LIMP, right: TAIL, eyes: 'right', x: 2, over: hoard(2), ms: 80 },
    { ...both(WINGS_UP), eyes: 'right', x: 2, over: hoard(3), ms: 80 },
    { ...both(WINGS_UP), mouth: 'open', over: hoard(), ms: 200 },
    // Under this wing? Under that one? Under a foot?
    { left: WINGS_UP, right: WINGS_LIMP, eyes: 'left', x: 2, ms: 160 },
    { left: WINGS_LIMP, right: WINGS_UP, eyes: 'right', x: -2, ms: 160 },
    { left: FOOT_UP, eyes: 'left', ms: 120 },
    { right: FOOT_UP, eyes: 'right', ms: 120 },
    // Somebody here has taken it.
    { ...both(WINGS_LIMP), eyes: 'boredLeft', ms: 240 },
    { ...both(STEAM), eyes: 'closed', over: [['puff', -2, 4], ['puff', 26, 4]], ms: 160 },
    { ...both(WINGS_HALF), eyes: 'closed', mouth: 'open', lift: -4, ms: 80 },
    { ...both(WINGS_UP), eyes: 'closed', mouth: 'open', lift: 4, over: [LOST], ms: 120 },
    { ...both(WINGS_LIMP), eyes: 'closed', mouth: 'open', over: thrown(12), ms: 80 },
    { ...both(WINGS_UP), eyes: 'closed', mouth: 'open', lift: 4, over: [LOST, ...thrown(0)], ms: 120 },
    { ...both(WINGS_HALF), eyes: 'closed', over: thrown(-4), ms: 80 },
    // Oh.
    { ...both(WINGS_UP), lift: 4, over: [LOST, ['glint', 8, 20]], ms: 240 },
    { ...both(WINGS_HALF), lift: 4, over: [LOST, ['glow', 8, 20]], ms: 120 },
    { ...both(WINGS_UP), eyes: 'left', lift: 4, over: [LOST, ['glint', 8, 20]], ms: 160 },
    { ...both(WINGS_HALF), eyes: 'right', lift: 4, over: [LOST, ['glow', 8, 20]], ms: 160 },
    { ...both(WINGS_LIMP), eyes: 'closed', ms: 120 },
    { eyes: 'smiling', ms: 240 },
    // It slips out, and is fetched back.
    { left: WINGS_HALF, eyes: 'left', over: [['coin', -2, 20]], ms: 160 },
    { left: TAIL, eyes: 'left', over: [['coin', 2, 20]], ms: 120 },
    { left: TAIL, eyes: 'boredRight', ms: 160 },
    { ms: 160 },
  ],
}
