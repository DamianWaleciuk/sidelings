import { once } from '../../model/late'
import type { Grid } from '../../model/creature'
import type { Reactions } from '../../model/reactions'
import { pose, within } from './special'

const BEATEN = once(() => pose({ feelers: ['snapped', 'droop'], wings: ['torn', 'down'] }))

/** Of a lamp that is out, with the cross cut into it, through which the light comes. */
const SHADE: Grid = [
  '........LLLLLLLL........',
  '.......LLLLLLLLLL.......',
  '.......LLLL  LLLL.......',
  '......LLLLL  LLLLL......',
  '......L          L......',
  '.....LL          LL.....',
  '.....LLLLLL  LLLLLL.....',
  '....LLLLLLL  LLLLLLL....',
  '....LLLLLLL  LLLLLLL....',
  '...LLLLLLLL  LLLLLLLL...',
  '...LLLLLLLLLLLLLLLLLL...',
  '..LLLLLLLLLLLLLLLLLLLL..',
]
const STAND: Grid = [
  '...........SS.....S.....',
  '...........SS.....S.....',
  '...........SS.....S.....',
  '...........SS....SSS....',
  '...........SS...........',
  '.........SSSSSS.........',
  '.......SSSSSSSSSS.......',
  '.......SSSSSSSSSS.......',
]
const lit = (rows: Grid): Grid => rows.map(row => row.replaceAll('L', 'G'))
const HAT = once((): Grid => lit(SHADE).map(row => row.replaceAll(' ', 'G')))

const props = once(() => ({
  shade: SHADE,
  shadeLit: lit(SHADE),
  hat: HAT(),
  /** Thrown off, upside down, and smaller the further it is. */
  hatFar: ['GGGGGGGGGG', '.GGGGGGGG.', '.GGGGGGGG.', '..GGGGGG..', '..GGGGGG..', '...GGGG...'],
  hatFarther: ['..GG..', '.GGGG.', '.GGGG.', 'GGGGGG'],
  stand: STAND,
} satisfies Reactions['props']))

/** The lamp goes on by itself, and the moth comes out of it with the shade on its head. */
export const REACTIONS: Reactions = {
  palette: { L: '#7a6f9e' },
  burst: {
    palette: { A: '#fff3a0', C: '#ff7fa5', D: '#8f7bff', H: '#55cfc0', K: '#ff9a4a' },
    // A bulb, a scale from its wing, and an eye spot.
    bits: [['.AAA.', 'AAAAA', 'AA.AA', '.AAA.', '.....', '.AAA.'], ['D.D.D', 'DDDDD', 'DDDDD', '.DDD.'], ['.KKK.', 'KK.KK', 'K...K', 'KK.KK', '.KKK.']],
    way: 'swirl',
  },
  hurt: () => ({ left: within(BEATEN().left), right: within(BEATEN().right), mouth: 'sad' }),
  grave: [...SHADE, ...STAND],
  props,
  risen: () => [
    { isGone: true, over: [['grave', 0, 0]], ms: 240 },
    // On, off, and on again.
    { isGone: true, over: [['shadeLit', 2, 4], ['stand', 2, 16]], ms: 80 },
    { isGone: true, over: [['shade', 2, 4], ['stand', 2, 16]], ms: 120 },
    { ...pose({ feelers: 'half', wings: 'none' }), lift: 4, eyes: 'none', over: [['shadeLit', 2, 4], ['stand', 2, 16]], ms: 80 },
    { ...pose({ feelers: 'up', wings: 'none' }), lift: 4, eyes: 'none', over: [['shadeLit', 2, 4], ['stand', 2, 16]], ms: 120 },
    { ...pose({ feelers: 'up', wings: 'down' }), lift: -4, eyes: 'closed', over: [['hat', 2, 0], ['stand', 2, 20]], ms: 80 },
    // Who turned that on?
    { lift: 0, eyes: 'left', over: [['hat', 2, -4]], ms: 160 },
    { ...pose({ wings: ['half', 'rest'] }), lift: 0, eyes: 'right', over: [['hat', 2, -4]], ms: 160 },
    { ...pose({ wings: 'down' }), lift: -4, eyes: 'closed', over: [['hat', 2, 0]], ms: 80 },
    { ...pose({ wings: 'up', feelers: 'up', body: 'hangs' }), lift: 4, eyes: 'open', over: [['hat', 4, -8]], ms: 120 },
    { ...pose({ wings: 'half', feelers: 'out', body: 'hangs' }), lift: 4, eyes: 'right', over: [['hatFar', 18, 0]], ms: 80 },
    { ...pose({ wings: 'down', feelers: 'out', body: 'hangs' }), lift: 4, eyes: 'right', over: [['hatFarther', 22, 0]], ms: 80 },
    { ...pose({ wings: 'half', feelers: 'half' }), lift: -4, eyes: 'closed', ms: 80 },
    { ...pose({ wings: 'rest', feelers: ['spread', 'out'] }), eyes: 'right', ms: 160 },
    { eyes: 'open', ms: 240 },
  ],
}
