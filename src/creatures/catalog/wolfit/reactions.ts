import { mirrored } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'
import { FLEX_HALF, FLEX_UP } from './poses'

/** Takes it on the chest: the chest thrown out, the hoodie a dot wider, and an ear knocked flat. Nothing much. */
const CHEST_OUT: HalfRows = {
  0: '..........',
  1: '..........',
  2: 'OOOO.O.O.O',
  3: '.WWWOOOO.O',
  16: '.OHHHHHHHH',
  17: 'O.HHHHHHHH',
  18: 'O.HHHHHHHH',
  19: 'O.OHHHHHHH',
}

/** Its barbell sunk in the ground up to the bar: a large plate with a small one outside it at each end, the ends of the sleeves out beyond them, grass between. */
const SUNK: Grid = mirrored([
  '....DD....',
  '....DD....',
  '..DDDD....',
  '..DDDD....',
  '..DDDD....',
  'IIDDDDIIII',
  'IIDDDDIIII',
  '..DDDD....',
  '..DDDD....',
  '..DDDD.L..',
  '..DDDDLL.L',
  '..DDDDLLLL',
])

/** The heap it is buried in. */
const MOUND: Grid = mirrored([
  '..UUUUUUUU',
  '.UUUUUUUUU',
  'UUUUUUUUUU',
  'UUUUUUUUUU',
])

/** Its barbell held over its head, laid on the whole frame: a plate at each end. */
const BARBELL: Grid = [
  'DD....................DD',
  'DD....................DD',
  'DDIIIIIIIIIIIIIIIIIIIIDD',
  'DDIIIIIIIIIIIIIIIIIIIIDD',
  'DD....................DD',
  'DD....................DD',
]

/** The barbell racked on its chest, the paws on it. The blanks keep the hoodie out of the characters of the bar. */
const RACKED: Grid = [
  'DD....................DD',
  'DD....................DD',
  'DD....................DD',
  'DDWWIIIIIIIIIIIIIIIIWWDD',
  'DDWWIIIIIIIIIIIIIIIIWWDD',
  'DD                    DD',
  'DD                    DD',
  'DD....................DD',
]

/** Clods thrown up as it bursts out. */
const DIRT: Grid = mirrored([
  'U...........',
  '...U....U...',
  '.U.....U....',
  '....U.......',
])

/** A paw out of the ground, round the bar, the arm under it. */
const PAW: Grid = ['.WW.', 'WWWW', 'WWWW', 'WWWW', '.OO.', '.OO.', '.OO.', '.OO.']

/** The arms by its sides gone up into the room beside it, the paws under the plates. Rows of 12 dots. */
const PRESS: HalfRows = {
  4: 'WW.OHHHHHHHH',
  5: 'WW.OHHHHHHHH',
  6: 'WW.O........',
  7: '.WO.........',
  8: '.OO.........',
  9: '.OO.......NN',
  10: '.OWO......NN',
  11: '.O.W.......M',
  12: '.OWW.....M..',
  13: '.O.WWW....MM',
  14: '.O...WW.....',
  15: '..OO.HHH.HO.',
  16: '.....HHHHHHH',
  17: '.....HHHHHHH',
  18: '.....HHHHHHH',
  19: '.....HHHHHHH',
  20: '......KKKKKK',
  21: '......KKKKKK',
  22: '......KKKK..',
  23: '...O..K..K..',
}

/** The bar at its chest: elbows down, paws up on the bar. */
const RACK: HalfRows = {
  16: '.OOHHHHHHH',
  17: 'O..HHHHHHH',
  18: 'O..HHHHHHH',
  19: 'O..HHHHHHH',
  20: 'O.O.KKKKKK',
  21: '.O..KKKKKK',
  22: '....KKKK..',
  23: '....K..K..',
}

const props = {
  mound: MOUND,
  barbell: BARBELL,
  racked: RACKED,
  dirt: DIRT,
  paw: PAW,
} satisfies Reactions['props']

/** Where the paw takes the bar of the grave and where its heap starts, in dots of the frame without the room at its sides. */
const [BAR_Y, MOUND_Y] = [20, 28]

/** What it does when clicked: a strongman's burst, a hit on the chest, its barbell sunk in the ground for a grave, and it presses it on the way out. */
export const REACTIONS: Reactions = {
  palette: { D: '#e5484d', I: '#c9cfdc', U: '#8a5a3c', L: '#5cc35a' },
  burst: {
    // The first is the flash, best the brightest.
    palette: { Y: '#fff07a', B: '#4fa3ff', R: '#ff6b6b', G: '#6be38a', V: '#c08bff' },
    // A dumbbell with its plates, and a shaker with its cap and spout, hollow.
    bits: [['B....B', 'BB..BB', 'BBBBBB', 'BB..BB', 'B....B'], ['.RR.', 'RRRR', 'R..R', 'R..R', 'R..R', 'RRRR']],
    way: 'ring',
  },
  // As left halves; the crossed eyes are added, and a smile: no big deal.
  hurt: { left: CHEST_OUT, mouth: 'smile' },
  grave: [...SUNK, ...MOUND],
  props,
  // The ground shakes, a paw grabs the bar, it bursts out with it at its chest, presses it, throws it away and flexes.
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 240 },
    { isGone: true, over: [['grave', 2, 0]], ms: 80 },
    { isGone: true, over: [['grave', -2, 0]], ms: 80 },
    { isGone: true, over: [['grave', 0, 0], ['dirt', -2, 20]], ms: 80 },
    { isGone: true, over: [['grave', 0, 0], ['paw', 8, BAR_Y]], ms: 240 },
    { left: RACK, right: RACK, eyes: 'open', lift: 4, behind: [['mound', 0, MOUND_Y]], over: [['racked', -2, 13], ['dirt', -2, 22]], ms: 200 },
    { left: RACK, right: RACK, eyes: 'closed', over: [['racked', -2, 17]], ms: 120 },
    { left: PRESS, right: PRESS, eyes: 'open', over: [['barbell', -2, 0]], ms: 160 },
    { left: PRESS, right: PRESS, eyes: 'smiling', over: [['barbell', -2, 0]], ms: 240 },
    // The throw: both arms push it off up and to the right, then the right one follows it while the left comes down.
    { left: PRESS, right: PRESS, eyes: 'open', over: [['barbell', 6, -2]], ms: 80 },
    { left: FLEX_HALF, right: PRESS, eyes: 'open', over: [['barbell', 14, -2]], ms: 120 },
    { right: PRESS, eyes: 'smiling', over: [['barbell', 20, -4]], ms: 120 },
    { eyes: 'smiling', ms: 120 },
    { right: FLEX_UP, eyes: 'smiling', ms: 400 },
    { ms: 160 },
  ],
}
