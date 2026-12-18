import { lay } from '../../model/scene'
import { BARE, BOUNCE, FOLD, rowsOf } from './special'
import type { Grid } from '../../model/creature'
import type { Reactions } from '../../model/reactions'

/** The crown, knocked askew. */
const ASKEW: Grid = ['.......C', '....C.CC', '...CC.CC', 'C..CCCCC', 'CCCCCC..', 'CCCC....', 'CC......']

const BOWL: Grid = [
  '....GGGGGGGGGGGGGGGG....',
  '...G                G...',
  '....GGG          GGG....',
  '...G                G...',
  '..G                  G..',
  '.G                    G.',
  '.G WWW   WWWWW   WWWW G.',
  'G WW WWWWW   WWWWW  WW G',
  'G                      G',
  'G                      G',
  'G                      G',
  'G                      G',
  'G                      G',
  'G                      G',
  'G                      G',
  'G                      G',
  '.G  VV VVVV VV VVVV V G.',
  '.G VVVVVV VVVVVVV VVV G.',
  '..GG                GG..',
  '....GGGGGGGGGGGGGGGG....',
]
const LOST_CROWN: Grid = ['C....CC....C', 'CC..CCCC..CC', 'CCCCCCCCCCCC', 'CCCCCCCCCCCC']

const props = {
  bowl: BOWL,
  leftGlass: BOWL.map(row => row.slice(0, 8).replace(/[WV ]/g, '.')),
  rightGlass: BOWL.map(row => row.slice(16).replace(/[WV ]/g, '.')),
  lost: LOST_CROWN,
  bubbles: ['.WW.......', 'W..W......', 'W..W...WW.', '.WW...W..W', '......W..W', '.......WW.'],
  splash: ['W....WW....W', 'WW...WW...WW', '.W........W.', '............', 'W..W....W..W'],
} satisfies Reactions['props']

/** Its own last wish: the crown floats up, and the bowl turns out too small for the rest. */
export const REACTIONS: Reactions = {
  palette: { G: '#bfe3f2', W: '#5cb8ff', V: '#b58cff' },
  burst: {
    palette: { Y: '#fff07a', B: '#5cc8ff', R: '#ff6b7e', V: '#b58cff', G: '#7be08a' },
    // A star, and a bubble with its gleam.
    bits: [['..Y..', 'YYYYY', '.YYY.', 'YY.YY', 'Y...Y'], ['.BBB.', 'BB..B', 'B...B', 'B...B', '.BBB.']],
    way: 'float',
  },
  hurt: { left: rowsOf(lay(BARE, ASKEW, 2, 0)), mouth: 'sad' },
  grave: lay(BOWL, LOST_CROWN, 6, 12),
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 360 },
    { isGone: true, over: [['bowl', 2, 4], ['lost', 8, 12], ['bubbles', 10, 18]], ms: 160 },
    { isGone: true, over: [['bowl', 2, 4], ['lost', 8, 8], ['bubbles', 10, 14]], ms: 160 },
    { isGone: true, over: [['bowl', 2, 4], ['lost', 8, 0], ['bubbles', 10, 10]], ms: 200 },
    { left: FOLD, eyes: 'closed', over: [['leftGlass', -4, 4], ['rightGlass', 24, 4], ['splash', 8, 0]], ms: 120 },
    { left: BOUNCE, lift: 4, ms: 240 },
    { left: FOLD, lift: 4, ms: 120 },
    { eyes: 'closed', ms: 120 },
    { eyes: 'smiling', ms: 320 },
    { ms: 240 },
  ],
}
