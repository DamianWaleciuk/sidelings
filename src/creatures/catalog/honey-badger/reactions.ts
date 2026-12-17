import { layProps } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'

/** A black eye, and an ear that is bent. */
const BLACK_EYE: HalfRows = {
  0: '......WWWWWWWW',
  1: '....WWWWWWWWWW',
  2: '.OO.WWWWWWWWWW',
  3: 'OOOOWW........',
  4: 'O.OOUU....UU..',
  5: '..OOUU....UU..',
  6: '..OOUU....UU..',
  7: '..OOUU....UUNN',
  8: 'WW.OUUUUUUUUNN',
  9: 'WW..UUUUUUUU..',
  10: 'WWW..OUUUUOO..',
}
/** A plaster across its head. */
const PLASTER: HalfRows = {
  0: '..OO.LLLLLLLLW',
  1: '.OOOWL.LLLL.LW',
  2: '.OOOWL.LLLL.LW',
  3: '..OOWLLLLLLLL.',
}

/** Full to the brim and over it, with the marks of its claws. */
const POT: Grid = [
  '..HHHHHHHHHHHHHH..',
  '.HHHHHHHHHHHHHHHH.',
  '.HHHHHHHHHHHHHHHH.',
  '..HHHHHHHHHHHHHH..',
  '    HH  HH   HH   ',
  '..JJHHJJHHJJJHHJ..',
  '.JJJHHJJHHJJJHHJJ.',
  'JJJJHHJJHHJJJHHJJJ',
  'JJJJHHJJJJJJJHHJJJ',
  'JJJJHHJJJJJJJHHJJJ',
  'JJJJHHJJ.JJ.JJJ.JJ',
  'JJJJHHJJJ.JJ.JJJ.J',
  'JJJJJJJJJ.JJ.JJJ.J',
  '.JJJJJJJJJ.JJ.JJJ.',
  '..JJJJJJJJJJJJJJ..',
  '....JJJJJJJJJJ....',
]

const props = {
  pot: POT,
  cross: ['...KK...', '...KK...', 'KKKKKKKK', 'KKKKKKKK', '...KK...', '...KK...', '...KK...', '...KK...', '...KK...', 'V..KK..V', 'VV.KK.VV', 'VVVVVVVV'],
  fist: ['..C.C.C.', '..C.C.C.', '.OOOOOO.', 'OOOOOOOO', 'OOOOOOOO', '.OOOOOO.', '..OOOO..', '..OOOO..'],
  shards: ['JJJ......................JJJ', 'JJJJ....................JJJ.', '.JJ.........HH...........J..', '....HH.....HHHH.......JJ....', '....HH................JJJ...', '.J.....................JJJ..', 'JJJ.....................JJ..'],
  drip: ['HHHHHHHHHHHH', '.HHHHHHHHHH.', '..HH....HH..', '........HH..'],
} satisfies Reactions['props']

/** Its honey pot, scratched. One paw goes through it, and the rest follows. It minds none of this. */
export const REACTIONS: Reactions = {
  palette: { H: '#ffbe3d', J: '#b4583a', K: '#a9b0c0', L: '#ffa9a0', U: '#8a63c8' },
  burst: {
    palette: { Y: '#ffe23d', H: '#ff8a3d', W: '#ffffff', B: '#5cc8ff', G: '#8fd460' },
    // Bees, going either way, and a drop of honey.
    bits: [['..YY.', '.YY..', 'YY.YY', 'YY.YY'], ['..H.', '.HH.', 'HHHH', 'H.HH', '.HH.'], ['YY...', '.YY..', 'Y.YYY', 'Y.YYY']],
    way: 'swirl',
    count: 5,
  },
  hurt: { left: BLACK_EYE, right: PLASTER, mouth: 'open' },
  grave: layProps(Array<string>(16).fill('.'.repeat(28)), props, [['pot', 0, 0], ['cross', 20, 4]]),
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 350 },
    { isGone: true, over: [['grave', 2, 0]], ms: 80 },
    { isGone: true, over: [['grave', -2, 0]], ms: 80 },
    { isGone: true, over: [['cross', 20, 8], ['pot', 0, 8], ['fist', 4, 3]], ms: 400 },
    { eyes: 'closed', mouth: 'open', lift: 4, over: [['shards', 0, 4]], ms: 130 },
    { mouth: 'open', lift: 4, over: [['shards', 0, 12]], ms: 130 },
    { eyes: 'boredLeft', over: [['drip', 8, 4]], ms: 450 },
    { eyes: 'closed', mouth: 'open', over: [['drip', 8, 4]], ms: 200 },
    { eyes: 'closed', mouth: 'flat', ms: 260 },
    { ms: 200 },
  ],
}
