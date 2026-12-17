import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'

/** An ear snapped in the middle. */
const EAR_SNAPPED: HalfRows = {
  0: '..........',
  1: '..........',
  2: '...OOOOO..',
  3: '..O....PO.',
  4: '.O.OO..PO.',
  5: '.O.OOO.PO.',
  6: 'O..O.O.PO.',
  7: 'O.PO.O..O.',
  8: 'O.PO.O..O.',
  9: 'O..OO....O',
  10: '.OO.......',
}

/** The other one pressed together like a squeeze box. */
const EAR_CRUMPLED: HalfRows = {
  0: '..........',
  1: '...OOO....',
  2: '..O..O....',
  3: '..OPP.O...',
  4: '...O.PPO..',
  5: '....O..O..',
  6: '...O.PP.O.',
  7: '..OPP..O..',
  8: '...O..O...',
  9: '....O....O',
}

/** An ear that gives a twitch. */
const EAR_FOLDED: HalfRows = { 0: '..........', 1: '..........', 2: '...OOO....', 3: '..O...O...', 4: '..OOOPPO..' }

/** A carrot, and another one across it, on a mound. */
const CARROTS: Grid = [
  '.....LL..LL..LL.....',
  '.....LLL.LL.LLL.....',
  '......LLLLLLLL......',
  '........LLLL........',
  '......CCCCCCCC......',
  '......CCCCCC  ......',
  '......CCCCCCCC......',
  '..                  ',
  '..CCC CCCCCCCCCC.LLL',
  'CCCCCCCCCCCCCCCCLLL.',
  'CCCCCCCCCCCCCCCCLLL.',
  '..CCCCCCCC CCCCC.LLL',
  '..                  ',
  '......CCCCCCCC......',
  '......CCCCCCCC......',
  '.......  CCCC.......',
  '.......CCCCCC.......',
  '.......CCCCC .......',
  '........CCCC........',
  '........CCCC........',
  '....GGGGGGGGGGGG....',
  '..GGGGGGGGGGGGGGGG..',
  '.GGGGGGGGGGGGGGGGGG.',
  'GGGGGGGGGGGGGGGGGGGG',
]

const props = {
  carrots: CARROTS.slice(0, 20),
  mound: CARROTS.slice(20),
  crumbs: ['C...C..C', '..C...C.', 'C...C..C'],
  dirt: ['.G....G...G.', 'G..G....G..G', '..G..GG...G.'],
  leaf: ['LL..', '.LL.', 'LLLL', '.LLL'],
} satisfies Reactions['props']

/** Somebody down there pulls the carrots in and eats them. Then come the ears. */
export const REACTIONS: Reactions = {
  burst: {
    palette: { Y: '#ffe27a', C: '#ff8f35', L: '#5ed06a', P: '#ff8fb3', V: '#9d8bff' },
    // A clover and a carrot.
    bits: [['.L.L.', 'LL.LL', '..L..', 'LL.LL', '.L.L.'], ['L.L', '.L.', 'CCC', 'CCC', '.C.', '.C.']],
    way: 'fountain',
    count: 5,
  },
  hurt: { left: EAR_SNAPPED, right: EAR_CRUMPLED, mouth: 'sad' },
  grave: CARROTS,
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 300 },
    { isGone: true, over: [['carrots', 0, 8], ['mound', 0, 24]], ms: 100 },
    { isGone: true, over: [['carrots', 0, 12], ['mound', 0, 24]], ms: 160 },
    { isGone: true, over: [['carrots', 0, 20], ['mound', 0, 24]], ms: 100 },
    { isGone: true, over: [['crumbs', 6, 20], ['mound', 0, 24]], ms: 220 },
    { eyes: 'none', lift: -12, over: [['mound', 0, 24]], ms: 260 },
    { eyes: 'none', left: EAR_FOLDED, lift: -12, over: [['mound', 0, 24]], ms: 160 },
    { lift: -4, eyes: 'left', over: [['mound', 0, 24]], ms: 280 },
    { mouth: 'open', lift: 4, over: [['dirt', 0, 22], ['dirt', 8, 20, 'flip']], ms: 240 },
    { eyes: 'smiling', mouth: 'open', over: [['leaf', 12, 22]], ms: 140 },
    { eyes: 'smiling', mouth: 'flat', over: [['leaf', 12, 22]], ms: 140 },
    { eyes: 'smiling', ms: 220 },
    { ms: 100 },
  ],
}
