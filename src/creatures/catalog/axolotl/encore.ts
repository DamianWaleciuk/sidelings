import { CLEAR, both } from '../../model/scene'
import { PROPS } from './special'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Special } from '../../model/scene'

/** An arm up beside its head, over the gills there. */
const WAVE: HalfRows = {
  0: 'O.O.O...........', 1: 'OOOOO......OOOOO', 2: 'OOOOO...OOO.....', 3: '.OOO..OO........', 4: '..OO..O.........', 5: '..OO..O.........', 6: '..OO..O.........', 7: '..OO..O.....N...',
  8: '..OOO.O......NNN', 9: '...OO..O........', 10: '...OOO..OOO.....', 11: '....OOO...O.....', 12: '.....OOOOOO.....', 13: '..........OOOOOO',
}
const WAVE_LOW: HalfRows = {
  ...WAVE, 0: '................', 1: '...........OOOOO', 2: '........OOO.....', 3: 'O.O.O.OO........', 4: 'OOOOO.O.........', 5: 'OOOOO.O.........', 6: '.OOO..O.........', 7: '..OOO.O.....N...',
}
/** What is left of it. */
const STUMP: HalfRows = { 9: '.PP..O........', 10: 'P.P...OOO.....', 11: '..OO....O.....', 12: '..OOOOOOO.....', 13: '...OO....OOOOO' }
const BUD: HalfRows = { 8: 'P..PO......NNN', 9: 'OOO..O........', 10: 'OOOO..OOO.....', 11: '.OOOO...O.....', 12: '...OOOOOO.....', 13: '.........OOOOO' }
const HALF_GROWN: HalfRows = { 4: 'O.O.O.........', 5: 'OOOOO.........', 6: 'OOO.O.........', 7: '.OO.O.....N...', 8: '.OO.O......NNN', 9: '.OOO.O........', 10: '..OOO.OOO.....', 11: '...OOO..O.....', 12: '....OOOOO.....', 13: '.........OOOOO' }
/** The gills up over its head, to make room beside it. */
const ASIDE: HalfRows = {
  0: '...PP.P.......', 1: '....PPP..OOOOO', 2: '..PP..OOO.....', 3: '....OO........', 4: '....O.........', 5: '....O.........', 6: '....O.........', 8: '....O......NNN', 9: '.....O........', 10: '......OOO.....',
}
const ASIDE_FLAT: HalfRows = { ...ASIDE, 0: '..............', 1: '..PP.....OOOOO', 2: '.PPPPPOOO.....', 3: '....OO........' }

/** Nothing behind it looks through. */
const whole = (rows: Grid): Grid => rows.map(row => row.replace(/O[^O]*O/, inside => inside.replaceAll('.', CLEAR)))

const props = () => ({
  ...PROPS,
  paw: [' O O O ', ' OOOOO ', ' OOOOO ', '  OOO  ', '  OO   ', '  OO   ', '  OO   '],
  pawOver: ['  OO   ', '  OO   ', '  OOO  ', ' OOOOO ', ' OOOOO ', ' O O O '],
  lying: ['O.O.O......', 'OOOOO......', 'OOOOOOOOOOO', '.OOOOOOOOOO'],
  lyingUp: ['...........', 'O.O.O......', 'OOOOOOOOOO.', '.OOOOOOOOOO'],
  sprout: ['.......P..P.', 'O.O.O...PPP.', 'OOOOOOO..PP.', 'OOOOOOOOOO..', '.OOOOOOOO.PP', '.OO..OO..PP.'],
  swollen: ['PP..OOOO..PP', '.PPO    OPP.', '..O      O..', 'PPO EE EEOPP', '..O      O..', 'P..OOOOOO..P', '.OO......OO.', '............'],
  mini: whole(['', 'P.P.OOOO.P.P', '.PPO....OPP.', '..O......O..', 'PPO.E..E.OPP', '..O.E..E.O..', 'PPO......OPP', '..O......O..', 'P..ONNNNO..P', '...O.NN.O...', '.OO.OOOO.OO.', '.O........O.']),
  miniWaves: whole(['O.O.........', 'OOO.OOOO.P.P', 'OOOO....OPP.', 'O.O......O..', 'O.O.E..E.OPP', 'O.O.E..E.O..', 'O.O......OPP', 'O.O......O..', 'OO.ONNNNO..P', '.OOO.NN.O...', '..O.OOOO.OO.', '..........O.']),
  miniLow: whole(['', '....OOOO.P.P', '...O....OPP.', 'O.O......O..', 'OOO.E..E.OPP', 'OOO.E..E.O..', 'O.O......OPP', 'O.O......O..', 'OO.ONNNNO..P', '.OOO.NN.O...', '..O.OOOO.OO.', '..........O.']),
  miniLost: whole(['', 'P.P.OOOO.P.P', '.PPO....OPP.', '..O......O..', 'PPO.E..E.OPP', '..O.E..E.O..', 'PPO......OPP', '..O......O..', '...O.NN.O..P', 'OO.O.NN.O...', '.OO.OOOO.OO.', '..........O.']),
  tinyPaw: ['O.O.', 'OOO.', '.OO.', '..O.'],
  tiny: whole(['', 'P.OOOO.P', 'PO....OP', '.O....O.', 'POE..EOP', '.OE..EO.', 'PO....OP', '.O....O.', '..OOOO..']),
  tinyWaves: whole(['O.......', 'O.OOOO.P', 'OO....OP', 'OO....O.', '.OE..EOP', '.OE..EO.', '.O....OP', '.O....O.', '..OOOO..']),
  sparks: ['V....V', '.V..V.', '......', 'VV..VV', '......', '.V..V.', 'V....V'],
} satisfies Special['props'])

/** Waves so hard that its hand comes off. It grows another, and the hand another axolotl. */
export const ENCORE: Special = {
  props,
  steps: () => [
    { right: WAVE_LOW, eyes: 'right', ms: 120 },
    { right: WAVE, eyes: 'smiling', mouth: 'open', ms: 120 },
    { right: WAVE_LOW, eyes: 'smiling', mouth: 'open', lift: 4, ms: 100 },
    { right: WAVE, eyes: 'smiling', mouth: 'open', x: -2, ms: 80 },
    { right: WAVE_LOW, eyes: 'smiling', mouth: 'open', x: 2, ms: 80 },
    // Off it goes, over its head.
    { right: STUMP, eyes: 'right', lift: 4, over: [['paw', 23, -2]], ms: 120 },
    { right: STUMP, over: [['pawOver', 12, 0]], ms: 100 },
    { right: STUMP, eyes: 'left', lift: 4, over: [['paw', -2, 2]], ms: 100 },
    { right: STUMP, eyes: 'left', lift: 4, over: [['lying', 0, 16]], ms: 240 },
    { right: STUMP, eyes: 'right', lift: 4, over: [['lyingUp', 0, 16]], ms: 240 },
    // It pushes.
    { right: STUMP, eyes: 'closed', x: -2, lift: 4, over: [['lying', 0, 16]], ms: 100 },
    { right: BUD, eyes: 'closed', x: 2, lift: 4, over: [['lying', 0, 16]], ms: 100 },
    { right: HALF_GROWN, eyes: 'closed', lift: 4, over: [['lyingUp', 0, 16]], ms: 100 },
    { right: WAVE, eyes: 'smiling', mouth: 'open', lift: 4, over: [['sparks', 22, -2], ['lying', 0, 16]], ms: 240 },
    { right: WAVE_LOW, eyes: 'smiling', mouth: 'open', lift: 4, over: [['lying', 0, 16]], ms: 120 },
    // The old one is not done yet.
    { right: WAVE, eyes: 'left', lift: 4, over: [['lyingUp', 0, 16]], ms: 120 },
    { ...both(ASIDE_FLAT), eyes: 'left', x: 4, lift: 4, over: [['sprout', -2, 14]], ms: 200 },
    { ...both(ASIDE), eyes: 'left', x: 6, over: [['swollen', -2, 12]], ms: 160 },
    { ...both(ASIDE_FLAT), eyes: 'left', x: 6, over: [['mini', -2, 8]], ms: 280 },
    { ...both(ASIDE), eyes: 'smiling', mouth: 'open', x: 6, lift: 4, over: [['miniWaves', -2, 8]], ms: 120 },
    { ...both(ASIDE_FLAT), eyes: 'smiling', mouth: 'open', x: 6, over: [['miniLow', -2, 8]], ms: 120 },
    { ...both(ASIDE), eyes: 'smiling', mouth: 'open', x: 6, lift: 4, over: [['miniWaves', -2, 8]], ms: 120 },
    // It takes after somebody.
    { ...both(ASIDE_FLAT), x: 6, over: [['miniLost', -2, 8], ['tinyPaw', 2, 0]], ms: 160 },
    { ...both(ASIDE_FLAT), eyes: 'closed', x: 6, lift: -4, over: [['miniLost', -2, 8], ['tinyPaw', 16, 4]], ms: 120 },
    { ...both(ASIDE), x: 6, lift: -4, over: [['mini', -2, 8], ['tiny', 16, 0]], ms: 280 },
    { ...both(ASIDE_FLAT), eyes: 'smiling', mouth: 'open', x: 6, lift: -4, over: [['miniWaves', -2, 8], ['tinyWaves', 16, 0]], ms: 120 },
    { ...both(ASIDE), eyes: 'smiling', mouth: 'open', x: 6, lift: -4, over: [['miniLow', -2, 8], ['tiny', 16, 0]], ms: 120 },
    { ...both(ASIDE_FLAT), eyes: 'smiling', mouth: 'open', x: 6, lift: -4, over: [['miniWaves', -2, 8], ['tinyWaves', 16, 0]], ms: 120 },
    // They are off into the world.
    { ...both(ASIDE), eyes: 'left', x: 4, over: [['mini', -8, 8], ['tiny', 2, 0]], ms: 100 },
    { left: ASIDE, right: WAVE_LOW, eyes: 'left', over: [['tiny', -6, 0]], ms: 100 },
    { right: WAVE, eyes: 'smiling', ms: 120 },
    { right: WAVE_LOW, eyes: 'smiling', ms: 120 },
    { right: STUMP, eyes: 'right', lift: 4, over: [['lying', 16, 16]], ms: 240 },
    { right: BUD, eyes: 'smiling', mouth: 'open', ms: 100 },
    { ms: 80 },
  ],
}
