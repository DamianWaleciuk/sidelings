import { once } from '../../model/late'
import { lay } from '../../model/scene'
import { at, BEATEN, FISHES } from './special'
import type { Grid } from '../../model/creature'
import type { Reactions } from '../../model/reactions'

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
/** From the rim down, a piece longer each time. */
const CRACK: Grid = ['....GG', '...GG.', '..GG..', '...GG.', '....GG', '..GGG.', '.GG...', '..GG..', '...GG.', '..GG..', '.GG...', 'GG....']

const props = once(() => ({
  ...FISHES(),
  bowl: BOWL,
  lost: LOST_CROWN,
  crack: CRACK.slice(0, 5),
  crackLonger: CRACK,
  /** The fish is close to the glass. */
  eye: ['..EEEEEE..', '.EE....EE.', 'EE......EE', 'E..EEE...E', 'E..EEE...E', 'EE.EEE..EE', '.EE....EE.', '..EEEEEE..'],
  eyeShut: ['', '', '', 'EE......EE', '.EEE..EEE.', '...EEEE...'],
  bubbles: ['.WW.......', 'W..W......', 'W..W...WW.', '.WW...W..W', '......W..W', '.......WW.'],
  jet: ['WWW.......', '..WWWW....', '.....WWW..', '.......WWW'],
  leftGlass: ['..GG', '.GG.', 'GG..', 'G...', 'GG..', '.GGG', '..GG'],
  /** The lower half of the bowl, which floats. */
  boat: ['GG                          GG', '.GG                        GG.', '  GGGG                  GGGG  ', '     GGGGGGGGGGGGGGGGGGGG     '],
  flood: ['WW  WW  WW  WW  WW  WW  WW  WW  ', '  WW  WW  WW  WW  WW  WW  WW  WW', ' '.repeat(32), 'WW  WW  WW  WW  WW  WW  WW  WW  '],
  ebb: [' '.repeat(32), ' '.repeat(32), '  WW      WW    WW      WW      ', 'WW  WW  WW  WW  WW  WW  WW  WW  '],
  wall: ['WW....WW........WW....WW', '..WW....WW....WW....WW..', '.WWWW..WWWW..WWWW..WWWW.', 'WWWWWWWWWWWWWWWWWWWWWWWW', 'WWWWWWWWWWWWWWWWWWWWWWWW', '.WW..WWWW..WWWW..WWWW.WW', 'WW..WW..WW..WW..WW..WW..', '..WW..WW..WW..WW..WW..WW'],
} satisfies Reactions['props']))

/** Its own last wish: the bowl turns out too small, and takes it home on the wave. */
export const REACTIONS: Reactions = {
  palette: { G: '#bfe3f2', V: '#b58cff' },
  burst: {
    palette: { Y: '#fff07a', B: '#5cc8ff', R: '#ff6b7e', V: '#b58cff', G: '#7be08a' },
    // A star, and a bubble with its gleam.
    bits: [['..Y..', 'YYYYY', '.YYY.', 'YY.YY', 'Y...Y'], ['.BBB.', 'BB..B', 'B...B', 'B...B', '.BBB.']],
    way: 'float',
  },
  hurt: () => ({ left: BEATEN(), mouth: 'sad' }),
  grave: () => lay(BOWL, LOST_CROWN, 6, 12),
  props,
  risen: () => [
    { isGone: true, over: [['grave', 0, 0]], ms: 240 },
    { isGone: true, over: [['bowl', 4, 4], ['lost', 10, 12], ['bubbles', 12, 14]], ms: 80 },
    { isGone: true, over: [['bowl', 0, 4], ['lost', 6, 8], ['bubbles', 8, 14], ['crack', 16, 4]], ms: 80 },
    { isGone: true, over: [['bowl', 2, 4], ['lost', 8, 0], ['eye', 8, 12], ['crack', 18, 4]], ms: 200 },
    { isGone: true, over: [['bowl', 2, 4], ['lost', 8, 0], ['eyeShut', 8, 12], ['crack', 18, 4]], ms: 80 },
    { isGone: true, over: [['bowl', 2, 4], ['lost', 8, 0], ['eye', 8, 12], ['crackLonger', 18, 4], ['jet', 22, 12]], ms: 120 },
    { isGone: true, over: [['wall', 2, 12], ['leftGlass', -2, 4], ['leftGlass', 26, 4, 'flip'], ['lost', 8, 0]], ms: 80 },
    { isGone: true, over: [at('soars', 0, -2), ['boat', -2, 16], ['flood', -2, 20]], ms: 120 },
    { isGone: true, over: [at('dips', 0, -2), ['boat', -2, 16], ['ebb', -2, 20]], ms: 120 },
    { isGone: true, over: [at('soars', 0, -2), ['boat', -2, 16], ['flood', -2, 20]], ms: 120 },
    { isGone: true, over: [at('dips', 0, -2), ['boat', -2, 16], ['ebb', -2, 20]], ms: 120 },
    { lift: 4, over: [['boat', -2, 20]], ms: 160 },
    { isGone: true, over: [at('lands', 0, 6)], ms: 120 },
    { lift: 4, eyes: 'smiling', ms: 120 },
    { eyes: 'smiling', ms: 200 },
    { ms: 160 },
  ],
}
