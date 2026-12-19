import { layProps } from '../../model/scene'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'
import { props as scenery } from './special'

/** One ear hangs by its root and the bare tail is broken in three places. */
const EAR_DOWN: HalfRows = {
  0: '............',
  1: '..........KK',
  2: '......OOOOKK',
  3: '.KKKKO......',
  4: 'KKKKO.......',
  5: 'KKK.O.......',
  6: 'KK..O.......',
  7: '.....O......',
  8: 'PP....O.....',
  9: '.PP.K..O....',
  10: '..PPKK..OONN',
  11: 'PPP.KK....NN',
  12: 'PP..KK......',
  13: '.PP.KK......',
  14: '..PPKKPPP...',
  15: '.PPPK.PPP..N',
}
/** Fur on end, and the tongue out on this side. */
const TONGUE_OUT: HalfRows = {
  0: '.K.K........',
  1: 'KKKKK.....KK',
  2: '.KKKK.OOOOKK',
  3: 'K.KKO.......',
  8: 'K..KK.O.....',
  9: '.KKKK..O....',
  10: 'K.KKKK..OONN',
  11: '.KKKKK....NN',
  12: 'KKKKKK......',
  13: '.KKKKK......',
  15: '.KKKK.PPP..N',
}

const props = {
  ...scenery,
  wreath: [
    '   GGGGGG   ', ' GGG GG GGG ', ' GG      GG ', 'GGG      GGG', 'GG        GG', 'GGG      GGG', ' GG      GG ', ' GGG    GGG ', '   GRRRRG   ', '   RR  RR   ',
  ],
  /** Worn round the neck. */
  collar: ['GGG..........GGG', '.GGG........GGG.', '..GGGGRRRRGGGG..', '....GGRRRRGG....'],
  tail: ['PP..', 'PP..', '.PP.', '.PP.', '..PP', '..PP', '..PP', 'P.PP', 'PPPP', '.PP.'],
} satisfies Reactions['props']

/** A dustbin with a wreath, as it died on stage. It looks whether anybody is left in the house. */
export const REACTIONS: Reactions = {
  palette: { R: '#ff5d6c' },
  burst: {
    palette: { Y: '#ffe066', G: '#8fd460', R: '#ff6b7e', V: '#b79ae0', B: '#5cc8ff' },
    // A star, and a leaf with its vein.
    bits: [['..Y..', 'YYYYY', '.Y.Y.', 'YY.YY'], ['...GG', '.GG.G', 'GG.GG', 'G.GG.', 'GG...']],
    way: 'rain',
  },
  hurt: { left: EAR_DOWN, right: TONGUE_OUT, mouth: 'open' },
  grave: layProps(Array<string>(16).fill('.'.repeat(24)), props, [['can', 0, 4], ['lid', 0, 1], ['wreath', 6, 5], ['tail', 20, 4]]),
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 300 },
    { isGone: true, over: [['can', 0, 8], ['eyes', 1, 5], ['lid', 0, 1], ['wreath', 6, 9]], ms: 350 },
    { isGone: true, over: [['can', 0, 8], ['eyes', 5, 5], ['lid', 0, 1], ['wreath', 6, 9]], ms: 350 },
    { isGone: true, over: [['can', 0, 8], ['lid', 0, 5], ['wreath', 6, 9]], ms: 260 },
    { eyes: 'open', mouth: 'open', lift: 4, over: [['can', 0, 14], ['lid', 0, 0]], ms: 160 },
    { eyes: 'smiling', lift: 4, over: [['lid', -12, 2], ['collar', 4, 12]], ms: 160 },
    { eyes: 'smiling', over: [['collar', 4, 16]], ms: 500 },
    { ms: 200 },
  ],
}
