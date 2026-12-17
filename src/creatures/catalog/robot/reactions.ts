import { mirrored } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'

/** The aerial is bent, so that its lamp lies on the head, and the screen is cracked. */
const CRACKED: HalfRows = {
  0: '......OOOO..',
  1: '....OO....O.',
  2: '....OO.....O',
  5: '.O...VVV..VV',
  6: '.O.VV...V...',
  7: 'OO.V.....V..',
  10: 'OO..........',
}

/** One arm has come off and lies at its foot, and that side of the screen is out. */
const ARMLESS: HalfRows = {
  0: '............',
  1: '............',
  5: '.O..V.VVVVVV',
  6: '.O.V........',
  7: '.O..........',
  8: '.O..........',
  9: '.O.V........',
  10: '.O.V........',
  15: '..O.O.......',
  16: '....O.PPPPPP',
  17: 'PPP.O.P.PP.P',
  18: 'P.P.O.PPPPPP',
  19: 'P.P.OO......',
}

/** Both arms up. */
const CHEERING: HalfRows = {
  12: 'P.OOOOOOOOOO',
  13: 'PP.......O..',
  14: 'PP..OOOOOOOO',
  15: '..OOO.......',
  16: '....O.PPPPPP',
  17: '....O.P.PP.P',
  18: '....O.PPPPPP',
}

/** Its own head for a stone, in the grass, with the sign for standby on the screen. */
const HEAD: Grid = mirrored([
  '..........OO',
  '..........OO',
  '...........O',
  '..OOOOOOOOOO',
  '.O.........A',
  '.O......AA.A',
  '.O.....AA..A',
  'OO.....A...A',
  'OO.....A....',
  'OO.....AA...',
  'OO......AA..',
  '.O.......AAA',
  '.O..........',
  '..OOOOOOOOOO',
  '.........O..',
  '....OOOOOOOO',
  'G..G........',
  '.G.G..G....G',
  '.GG..G.G..G.',
  'GGGGGGGGGGGG',
])

const props = {
  /** Hides what is not built yet, with the line that builds it at its foot. */
  dark: [...Array<string>(22).fill(' '.repeat(24)), 'L'.repeat(24), 'L'.repeat(24)],
} satisfies Reactions['props']

/** Turned off and on again: it is built anew line by line, from the feet up. */
export const REACTIONS: Reactions = {
  palette: { G: '#5fa860', L: '#e6fbff' },
  burst: {
    palette: { W: '#f4f8ff', Y: '#ffe066', C: '#3fd0e0', R: '#ff5a5a', P: '#ff9a4c' },
    // A nut, a screw and a spark of current.
    bits: [['.CCC.', 'CC.CC', 'CC.CC', '.CCC.'], ['PPPP', '.PP.', '..PP', '.PP.'], ['..YY', '.YY.', 'YYYY', '..Y.', '.Y..']],
    way: 'ring',
  },
  hurt: { left: CRACKED, right: ARMLESS, mouth: 'smile' },
  grave: HEAD,
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 350 },
    { isGone: true, ms: 90 },
    { isGone: true, over: [['grave', 0, 0]], ms: 90 },
    { isGone: true, ms: 200 },
    ...[-4, -8, -12, -16, -20].map(y => ({ eyes: 'none', over: [['dark', 0, y]], ms: 110 }) as const),
    { eyes: 'closed', ms: 150 },
    { left: CHEERING, right: CHEERING, eyes: 'smiling', mouth: 'open', lift: 4, ms: 300 },
    { eyes: 'smiling', ms: 250 },
    { ms: 200 },
  ],
}
