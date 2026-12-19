import { both } from '../../model/scene'
import { TAIL_UP } from './poses'
import type { HalfRows } from '../../model/recipe'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** An arm held out to its side, low and high. */
const ARM_OUT: HalfRows = { 11: 'OO.OOO......', 12: 'OOOOOO..PP..', 13: '.OOOOOOPPPP.', 14: '...OO.O.PP..' }
const ARM_HIGH: HalfRows = { 8: 'OOO.........', 9: 'OOOOOO......', 10: '.OOOOO......', 11: '...OOO......', 12: '...OO...PP..', 13: '...OOOOPPPP.', 14: '...OO.O.PP..' }
/** The same arm, with the neck as it is. */
const ARM_LOW: HalfRows = { 12: ARM_OUT[12]!, 13: ARM_OUT[13]!, 14: ARM_OUT[14]! }
/** Cheeks full of air, or of something else. Rows of 14 dots are wider than its head. */
const CHEEKS: HalfRows = { 4: '.OO...........', 5: 'OO............', 6: 'O.............', 7: 'O...........NN', 8: 'OO............', 9: '.OOOOO........' }
/** What it has swallowed is on its way down. */
const GULP: HalfRows = { 6: 'O...........', 7: '.O........NN', 8: '..OOO.......', 9: '...OO.......', 10: '..OO........', 11: '..OO........', 12: '..OOO...PP..' }
/** Nose up: this is not for eating. */
const DISGUST: HalfRows = { 5: 'O........N..', 6: 'O........NN.', 7: '.O........NN', 8: '..O......N..', 9: '...OOO......' }

const props = () => ({
  log: ['KKKKKKKKKKKKKKKKKKKKKKKKKKKK', 'K..KKKKKKK.KKKKKKKKKK..KKKKK', 'KKKKKK.KKKKKKKK..KKKKKKKKKKK', '.KKKKKKKKKKKKKKKKKKKKKKKKKK.'],
  fire: ['   F      ', '   FF  F  ', ' F FFF FF ', ' FFFGFFFF ', 'FFGGGGFGFF', 'FGGYYGGGGF', 'FGYYYYYYGF', 'KKKKKKKKKK'],
  fireHigh: ['      F   ', ' F   FF   ', ' FF FFF F ', ' FFFFGFFF ', 'FFGFGGGGFF', 'FGGGGYYGGF', 'FGYYYYYYGF', 'KKKKKKKKKK'],
  stick: [' JJ     ', ' JJJJ   ', '   JJJJ ', '     JJ '],
  mallow: ['  WWWW  ', ' WWWWWW ', ' WWWWWW ', ' WWWWWW ', ' WWWWWW ', '  WWWW  '],
  turned: ['  WWWW  ', ' WWWWWW ', ' WDDWWW ', ' WDDDWW ', ' DDDDDD ', '  DDDD  '],
  toasted: ['  DDDD  ', ' DDDDDD ', ' DDDDDD ', ' DDDDDD ', ' DDDDDD ', '  DDDD  '],
  flame: ['...F....', '..FF....', '..FGF...', '.FGGFF..'],
  flameHigh: ['.....F..', '..F.FF..', '..FFFF..', '.FFGFF..', '.FGGGFF.', 'FFGYGGF.', 'FGYYYGFF', 'FGYYYYGF'],
  flameHuge: ['....F.....', '.F..FF....', '.FF.FFF.F.', '.FFFFGFFF.', 'FFFGGGGFF.', 'FFGGGGGGFF', 'FGGGYYGGGF', 'FGGYYYYGGF', 'FGYYYYYYGF', 'FGYYYYYYGF', 'FFGYYYYGFF', '.FFGYYGFF.'],
  // The flame is drawn into its mouth, under its eye.
  drawn: ['..FF............', '.FFFF...........', '.FGGF...........', 'FFGGFF..........', 'FGGGGF..........', 'FGYYGF..........', 'FGYYGF..........', 'FGYYGG..........', 'FGYYYGGGFFFF....', 'FFGYYYYYGGGGFFF.', '.FFGGYYYYYYYYGGF', '...FFFFGGGGGGFF.'],
  drawnIn: ['..F.............', '.FGF............', '.FGGF...........', 'FGGGFF..........', 'FGYYGGFFFFFF....', 'FFGYYYYYGGGGFFF.', '.FFGGGYYYYYYYGGF', '....FFFFGGGGGFF.'],
  drawnOut: ['....FFFFFGGFF...', '..FFGGGGYYYGGFF.', '....FFGGYYYYYGGF', '........FFFGGFF.'],
  /** Its cheeks glow. */
  glow: Array<string>(8).fill('FFFF....................FFFF'),
  ember: ['.FGGGGF.', 'FGYYYYGF', 'FGYYYYGF', '.FGGGGF.'],
  smoke: ['..W...', '.WW...', '..WW..', '...W..'],
  fireball: ['..FF..', '.FGGF.', 'FGYYGF', 'FGYYGF', '.FGGF.', '..FF..'],
} satisfies Special['props'])

const LOG: Placed = ['log', -2, 20]
/** On its stick over the fire, which flickers from step to step. */
const toasts = (at: number, mallow: string, step: Partial<SceneStep>, ...more: Placed[]): SceneStep => ({
  left: ARM_OUT, eyes: 'left', x: 2, lift: 4, ms: 120, ...step, over: [LOG, [at % 2 ? 'fireHigh' : 'fire', -2, 16], ['stick', 4, 12], [mallow, -2, 8], ...more],
})
/** Those it has left before lie beside it. */
const HEAP: Placed[] = [['toasted', 10, 14], ['toasted', 18, 14]]
const TOP: Placed = ['toasted', 14, 8]
const leaves = (at: number, step: Partial<SceneStep>, ...more: Placed[]): SceneStep => ({ x: -4, lift: 4, ms: 120, ...step, over: [LOG, [at % 2 ? 'fireHigh' : 'fire', -2, 16], ...HEAP, ...more] })

/** Toasts a marshmallow. It catches fire, and that is the part worth eating. */
export const ENCORE: Special = {
  // The wood has the colour it has when it comes back from its grave.
  palette: { D: '#eec48a', J: '#b9773c' },
  props,
  steps: () => [
    toasts(0, 'mallow', { ms: 200 }),
    toasts(1, 'mallow', { right: TAIL_UP, eyes: 'smiling' }),
    toasts(0, 'turned', { left: ARM_HIGH }),
    toasts(1, 'turned', { right: TAIL_UP, eyes: 'closed' }),
    toasts(0, 'toasted', { eyes: 'smiling', ms: 160 }),
    toasts(1, 'toasted', {}, ['flame', -2, 4]),
    toasts(0, 'toasted', { left: ARM_HIGH, eyes: 'open' }, ['flameHigh', -2, 1]),
    toasts(1, 'toasted', { ...both(ARM_HIGH), eyes: 'left' }, ['flameHuge', -2, -3]),
    toasts(0, 'toasted', { left: ARM_HIGH, right: TAIL_UP, eyes: 'smiling', ms: 160 }, ['flameHuge', -2, -4, 'flip']),
    // It takes a deep breath. To blow it out, surely.
    toasts(1, 'toasted', { left: { ...CHEEKS, ...ARM_LOW }, right: CHEEKS, eyes: 'closed', ms: 240 }, ['flameHuge', -2, -3]),
    toasts(0, 'toasted', { mouth: 'open' }, ['drawn', -2, 0]),
    toasts(1, 'toasted', { right: ARM_HIGH, mouth: 'open' }, ['drawnIn', -2, 4]),
    toasts(0, 'toasted', { mouth: 'open', ms: 100 }, ['drawnOut', -2, 8]),
    toasts(1, 'toasted', { left: { ...CHEEKS, ...ARM_LOW }, right: CHEEKS, eyes: 'closed', lit: [['glow', -2, 4]], ms: 160 }),
    toasts(0, 'toasted', { left: { ...CHEEKS, ...ARM_LOW }, right: { ...CHEEKS, ...TAIL_UP }, eyes: 'smiling', lit: [['glow', -2, 4]] }),
    toasts(1, 'toasted', { left: { ...GULP, ...ARM_LOW }, right: GULP, eyes: 'closed' }, ['ember', 10, 8]),
    toasts(0, 'toasted', { left: { ...GULP, ...ARM_LOW }, right: { ...GULP, ...TAIL_UP }, eyes: 'closed' }, ['ember', 10, 14]),
    toasts(1, 'toasted', { right: TAIL_UP, eyes: 'smiling', ms: 200 }, ['smoke', 18, 8]),
    // And this?
    toasts(0, 'toasted', { ms: 160 }),
    toasts(1, 'toasted', { left: { ...DISGUST, ...ARM_LOW }, right: DISGUST, eyes: 'boredLeft', ms: 240 }),
    { left: ARM_HIGH, eyes: 'left', x: 0, lift: 4, over: [LOG, ['fire', -2, 16], ['toasted', 2, -2]], ms: 100 },
    { left: ARM_OUT, right: ARM_HIGH, eyes: 'right', x: -2, lift: 4, over: [LOG, ['fireHigh', -2, 16], ['toasted', 12, -4]], ms: 100 },
    leaves(0, { eyes: 'right' }, ['toasted', 18, 0]),
    leaves(1, { right: ARM_HIGH, eyes: 'right', ms: 160 }, TOP),
    // Oh, pardon.
    leaves(0, { ...both(CHEEKS), eyes: 'closed', ms: 160 }, TOP),
    leaves(1, { ...both(GULP), eyes: 'closed', mouth: 'open' }, TOP, ['fireball', 10, 6]),
    leaves(0, { eyes: 'right' }, TOP, ['flame', 14, 5]),
    leaves(1, { left: ARM_HIGH, eyes: 'right', ms: 160 }, TOP, ['flameHigh', 14, 2]),
    leaves(0, { ...both(ARM_HIGH), eyes: 'smiling', ms: 240 }, TOP, ['flameHuge', 14, -2], ['flame', 18, 10]),
    { ...both(CHEEKS), eyes: 'smiling', over: [['smoke', 8, 0]], ms: 160 },
    { eyes: 'smiling', over: [['smoke', 14, 0, 'flip']], ms: 120 },
    { ms: 120 },
  ],
}
