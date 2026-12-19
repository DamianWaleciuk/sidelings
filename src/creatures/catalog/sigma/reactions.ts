import { at, BEATEN, POSES } from './special'
import type { Grid } from '../../model/creature'
import type { Reactions } from '../../model/reactions'

/** Itself in marble, from its better side. It had ordered this long before. */
const MARBLE: Grid = [
  '.......LLLLLLLLL........',
  '.....LLLLLLLLLLLLL......',
  '....LLLLLLLLLLLLLLL.....',
  '....LL....LLLLLLLLLL....',
  '...LLLLLL...LLLLLLLL....',
  '...LLLLLL..LLLLLLLL.....',
  '....L.LL...LL.LLLL......',
  '...L.......L..LLL.......',
  '..LL.......LL.L.........',
  '....LLL.......L.........',
  '....LL........L.........',
  '...L.......LL.L.........',
  '...LLLLLLLLL..L.........',
  '.........L....LL........',
  '.......LL......LLL......',
  '.....LLL.........LLL....',
]
const PLINTH: Grid = ['....CCCCCCCCCCCCCCCC....', '......C          C......', '......C          C......', '....CCCCCCCCCCCCCCCC....']

const props = {
  ...POSES,
  marble: MARBLE,
  plinth: PLINTH,
  chips: ['LLL.....................LL..', 'LL.....................LLLL.', '.........................LL.', '............................', 'LL........................LL', 'LLLL....................LLLL', '.LL......................LL.'],
  chipsLow: ['LL........................LL', '.LLL....................LLL.', '............................', '.LL......................LL.', 'LLLL..LL............LL..LLLL'],
  /** The last of it. */
  eyebrow: ['LLLLLL', 'LLLLLL'],
} satisfies Reactions['props']

export const REACTIONS: Reactions = {
  palette: { L: '#e9ecf2', C: '#9aa3b5' },
  burst: {
    palette: { W: '#ffffff', G: '#ffc83d', T: '#3fe0a0', P: '#ff6fa8', B: '#5aa8ff' },
    // A glint, and a hand mirror.
    bits: [['..W...', '..W...', 'WW.WWW', '..W...', '..W..W'], ['.GG..', 'G..G.', 'G..G.', '.GG..', '...G.', '....G']],
    way: 'ring',
  },
  hurt: { left: BEATEN, mouth: 'sad' },
  grave: [...MARBLE, ...PLINTH],
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 240 },
    // The bust looks to both sides.
    { isGone: true, over: [['plinth', 0, 20], ['marble', 0, 4, 'flip']], ms: 160 },
    { isGone: true, over: [['plinth', 0, 20], ['marble', 0, 4]], ms: 120 },
    { isGone: true, over: [['plinth', 0, 20], ['marble', 0, 0]], ms: 80 },
    { isGone: true, over: [['plinth', 2, 20], ['marble', 0, 4, 'flip']], ms: 80 },
    { isGone: true, over: [['plinth', -2, 20], ['marble', 0, 0, 'flip']], ms: 80 },
    { isGone: true, over: [['plinth', 0, 24], at('looksUp', 0, -4), ['chips', -2, 4]], ms: 160 },
    { isGone: true, over: [at('shocked'), ['chipsLow', -2, 16]], ms: 80 },
    { isGone: true, over: [at('flinches'), ['eyebrow', 11, 0]], ms: 120 },
    { isGone: true, over: [at('swept'), ['eyebrow', 11, 2]], ms: 160 },
    { isGone: true, over: [at('swept'), ['eyebrow', 18, 12]], ms: 80 },
    { isGone: true, over: [at('anvil'), ['eyebrow', 18, 20]], ms: 240 },
    { eyes: 'closed', ms: 80 },
    { ms: 160 },
  ],
}
