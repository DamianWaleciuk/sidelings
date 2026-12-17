import { PROPS } from './special'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'

/** Its blotches have burnt out to rings, and it smokes. */
const BURNT: HalfRows = {
  0: '......AAAAOO',
  1: '..OOOOA..A..',
  2: '.O.....AA...',
  6: 'O...........',
  7: '.O.......NNN',
  8: '..O.........',
  9: '.W.OOO......',
  10: 'W...OO......',
  11: 'W..OOO......',
  12: '.WOOOO..AA..',
  13: '.WOOOOOA..A.',
  14: 'W.OOO.O.AA..',
  15: 'W.OOO.......',
  16: '.O....OOOOAA',
  17: 'O....OOOOOA.',
  18: 'O....OOOOOA.',
  19: 'OOOO..OOOOAA',
}

/** Burnt logs for a cross, and the last of the smoke. */
const LOGS: Grid = [
  '..........KKKK......W...',
  '..........KKKK.......W..',
  '.W..KKKKKKKKKKKKKKKK.W..',
  'W...KKKKKKKKKKKKKKKKW...',
  'W.........KKKK......W...',
  '.W........KKKK.......W..',
  '.W........KKKK..........',
  '....AA.AAAKKKKAA.AA.....',
]
/** An iron bowl with blotches like its own, and its mug beside it, as full as ever. */
const BOWL: Grid = [
  'IIIIIIIIIIIIIIIIIIIIIIII',
  'IIIIIIIIIIIIIIIIIIIIIIII',
  ' II   PP         PP  II ',
  ' II  PPPP       PPPP II ',
  '  II PPPP  PP   PPPPII  ',
  '  II  PP  PPPP   PP II  ',
  '   III    PPPP    III   ',
  '    IIIIII PP IIIIII    ',
  '      IIIIIIIIIIII......',
  '....II....II....IIWWWW..',
  '..II......II......W..WWW',
  'II........II......WWWW.W',
]

/** All that shows of it over the bowl. */
const INSIDE: HalfRows = Object.fromEntries(Array.from({ length: 11 }, (_, row) => [row + 9, '............']))

const props = {
  sparks: PROPS.sparks,
  high: PROPS.high,
  low: PROPS.low,
  logs: LOGS,
  bowl: BOWL,
  tongue: ['..F.', '.FF.', '.FF.', 'FGF.', 'FGGF', 'FGGF', 'FGGF', 'GGGF'],
  mug: ['WWWWWW', 'WWWW.W', 'WWWWWW', 'WWWW..'],
} satisfies Reactions['props']

/** The fire is lit again, and it is in it, with its coffee. */
export const REACTIONS: Reactions = {
  palette: { A: '#8d8a94', I: '#7d8496', K: '#8a5f4c' },
  burst: {
    palette: { Y: '#fff0a0', F: '#ff6b2c', V: '#9a90f0', W: '#e6eef5', P: '#ff5f8a' },
    // A flame with a hollow, an ember, and the mug.
    bits: [['.F...', '.FF..', 'FF.F.', 'F..FF', '.FFF.'], ['.PP', 'PPP', 'PP.'], ['WWWW.', 'W..WW', 'W..WW', 'WWWW.']],
    way: 'float',
  },
  hurt: { left: BURNT, right: BURNT },
  grave: [...LOGS, ...BOWL],
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 400 },
    { isGone: true, over: [['grave', 0, 0], ['sparks', 4, 8]], ms: 130 },
    { isGone: true, over: [['logs', 0, 4], ['tongue', 4, 4], ['tongue', 14, 4], ['bowl', 0, 12]], ms: 130 },
    { isGone: true, over: [['high', 0, 0], ['bowl', 0, 12]], ms: 130 },
    { isGone: true, over: [['high', 0, -2, 'flip'], ['bowl', 0, 12]], ms: 130 },
    { left: INSIDE, right: INSIDE, eyes: 'closed', behind: [['tongue', 0, 0], ['tongue', 20, 0, 'flip']], over: [['bowl', 0, 12]], ms: 250 },
    { left: INSIDE, right: INSIDE, eyes: 'smiling', behind: [['tongue', 0, 0, 'flip'], ['tongue', 20, 0]], over: [['bowl', 0, 12]], ms: 450 },
    { eyes: 'smiling', mouth: 'open', lift: 4, over: [['low', 0, 16]], ms: 160 },
    { eyes: 'smiling', over: [['sparks', 4, 20], ['mug', 18, 12]], ms: 400 },
    { ms: 220 },
  ],
}
