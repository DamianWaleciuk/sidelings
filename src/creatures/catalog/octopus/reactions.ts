import { layProps, mirrored } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'

/** Its arms are tied in a bow under it. */
const BOW: HalfRows = {
  1: '........OO....',
  2: '.......O......',
  3: '......O.......',
  4: '......O.......',
  5: '......O.......',
  6: '......O.......',
  7: '......O.......',
  8: '.......O.....N',
  9: '.......O....N.',
  10: '.......O......',
  11: '.OOOO...OO....',
  12: 'OO..OOO...OOOO',
  13: 'O.....OOO.OO..',
  14: 'O........OOO..',
  15: 'O.....OOO.OO..',
  16: 'OO.OOO..OO.OOO',
  17: '.OOO...OO.....',
}
/** On the right one end sticks up and a loop is longer. */
const BOW_RIGHT: HalfRows = {
  ...BOW,
  10: '..OOO..O......',
  11: 'OO..OO..OO....',
  12: 'O....OOO..OOOO',
  17: '.OOO.OOO......',
}

const ARMS_UP: HalfRows = {
  0: 'OO........OOOO',
  1: 'O.......OO....',
  2: 'O......O......',
  5: 'O.OO..O.......',
  6: 'O...O.O.......',
  7: 'O...O.O.......',
  8: 'O...O..O...N..',
  9: 'O...O..O....NN',
  10: '.O.OO..O......',
}

const LID: Grid = mirrored(['..YYDDDDDD', '.DYYDDDDDD', 'DDYYDDDDDD', 'DDYYDDDDDD'])
const CHEST: Grid = mirrored([
  'DDYYDDYYYY', 'DDYYDDYY  ', 'D YY  YY  ', 'DDYYDDYYYY',
  'DDYYDDDDDD', 'D YY      ', 'DDYYDDDDDD', 'DDYYDDDDDD',
])

const props = {
  lid: LID,
  chest: CHEST,
  anchor: ['.....AA.....', '....A..A....', '.....AA.....', '..AAAAAAAA..', '.....AA.....', '.....AA.....', '.....AA.....', '.....AA.....'],
  /** Two arms that did not fit in. */
  down: ['..OO', '.OO.', 'OO..', 'OO.P', 'OO..', 'OO.P', 'OO..', 'OO.O', '.OOO'],
  up: ['.OOO..', 'OO.OO.', 'O...OO', 'OO..OO', '..P.OO', '....OO', '..P.OO', '....OO', '..P.OO', '....OO', '...OO.', 'OOOO..'],
  push: ['.OO.', 'OOOO', 'OPO.', 'OOO.', 'OPO.', 'OOO.', 'OPO.', 'OOO.'],
  eyes: ['EE....EE', 'EE....EE'],
  papers: ['....AA...........WW.....WW..', '....AA...WWW.....WW......W..', '.........W.W................', 'WW.......WWW..........AA....', 'WW....................AA....'],
} satisfies Reactions['props']

/** It is filed away in a chest. Two arms lift the lid, and there are six more. */
export const REACTIONS: Reactions = {
  palette: { D: '#a56a3e', Y: '#ffd257', A: '#a9b0c0', W: '#eef2ff' },
  burst: {
    palette: { W: '#ffffff', K: '#8f7bff', O: '#ff7a5c', Y: '#ffd257', G: '#5fe0b0' },
    // A drop of ink, and a page with its corner folded.
    bits: [['..K..', '.KKK.', 'KK.KK', 'KKKK.', '.KK..'], ['WWW..', 'W.WW.', 'W..W.', 'WWWW.']],
    way: 'fan',
  },
  hurt: { left: BOW, right: BOW_RIGHT },
  grave: layProps(Array<string>(20).fill('.'.repeat(28)), props, [['anchor', 8, 0], ['lid', 4, 8], ['chest', 4, 12], ['down', 0, 11], ['up', 22, 0]]),
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 350 },
    { isGone: true, over: [['chest', 4, 16], ['push', 6, 11], ['push', 18, 11, 'flip'], ['lid', 4, 8], ['anchor', 8, 0]], ms: 260 },
    { isGone: true, over: [['chest', 4, 16], ['push', 6, 8], ['push', 18, 8, 'flip'], ['lid', 4, 4], ['anchor', 8, -4], ['eyes', 10, 12]], ms: 420 },
    { left: ARMS_UP, right: ARMS_UP, eyes: 'left', lift: -4, over: [['lid', 4, 0], ['chest', 4, 16]], ms: 220 },
    { left: ARMS_UP, right: ARMS_UP, lift: 4, over: [['papers', 0, 0], ['chest', 4, 16]], ms: 200 },
    { left: ARMS_UP, right: ARMS_UP, eyes: 'smiling', mouth: 'open', lift: 4, over: [['papers', 0, 18]], ms: 240 },
    { left: ARMS_UP, right: ARMS_UP, eyes: 'smiling', ms: 300 },
    { ms: 200 },
  ],
}
