import { both, halved } from '../../model/scene'
import { WINGS_UP } from './special'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** The wings beaten down, and half way. */
const WINGS_DOWN: HalfRows = { 11: '.......O....', 12: '......OO....', 13: '..OOOO.O....', 14: 'OOO..O.O....', 15: 'O...O..O....', 16: 'O..OO..O....', 17: 'OOO.O.......', 18: '....O.NNN...', 19: '.....NNNNOOO' }
const WINGS_OUT: HalfRows = { 9: 'O......ONNNN', 10: 'OOOO...O..NN', 11: 'O..OOO.O....', 12: '.O...OOO....', 13: '.OO....O....', 14: '..OOO.OO....', 15: '....OO......', 16: '....O.......', 17: '....O.......', 18: '....O.NNN...', 19: '.....NNNNOOO' }
/** One wing over what is not its own. */
const WING_OVER: HalfRows = { 12: '.......O....', 13: '....OOOOOOO.', 14: '..OO.......O', 15: '.O..........', 16: 'O...OO......', 17: 'O..O..OOO...', 18: 'O..O..NNNOOO', 19: '.OOOOONNNNOO' }
/** The neck goes out to the left, as far as it reaches. */
const NECK_OUT: Grid = [
  '............................',
  '......OOOOO.................',
  '....OO.....OO...............',
  '...O.OO......O..............',
  '...O..EE.....O..............',
  '...O..EE......O.............',
  'NNNN...........O............',
  'NNNNN...........O...........',
  'NNNNNO...........O..........',
  '.NN..OOOO........O..........',
  '.........O........O.........',
]

const props = () => ({
  bell: ['...YY...', '..YYYY..', '..YYYY..', '.YYYYYY.', '.YYYYYY.', 'YYYYYYYY', '........', '...YY...'],
  swung: ['.....YY.', '...YYYY.', '..YYYYYY', '.YYYYYY.', 'YYYYYY..', '.YYYY...', '..YY....', '.YY.....'],
  rope: ['SS', 'SS', 'SS', 'SS', 'SS', 'SS', 'SS', 'SS', 'SS', 'SS', 'SS', 'SS'],
  taut: ['SS......', '.SS.....', '.SS.....', '..SS....', '..SS....', '...SS...', '...SS...', '....SS..', '....SS..'],
  torn: ['SS..', 'SS..', '.SS.', 'S.SS'],
  din: ['W....W....W..W....W....W....', '.W....W...W..W...W....W.....', '..W....................W....', 'W....W..............W....W..'],
  louder: ['..W....W....WW....W....W....', 'W..W...W..........W...W..W..', '.W...W..............W...W...', '...W..................W.....'],
  // From the side, running.
  runs: ['....OOOO..............', '...OOOOOO.............', 'NN.O..OOO.............', 'NNNO..OOOO............', 'NNNOOOOOOO............', '.N....OOOO..........OO', '......OOOO....OOOOOOO.', '......OOOOO.OOOOOOOO..', '......OOOOOOOOOOOOOO..', '.......OOOOOO....OOO..', '.......OOOOOOOOOOOO...', '........OOOOOOOOOO....', '.........NN....NN.....', '........NN......NN....', '.......NNN.......NNN..'],
  strides: ['....OOOO..............', '...OOOOOO.............', 'NN.O..OOO.............', 'NNNO..OOOO............', 'NNNOOOOOOO..........O.', '.N....OOOO.........OO.', '......OOOO....OOOOOOO.', '......OOOOO.OOOOOOOO..', '......OOOOOOO....OOO..', '.......OOOOOOOOOOOOO..', '.......OOOOOOOOOOOO...', '........OOOOOOOOOO....', '...........NNNN.......', '..........NN.NN.......', '.........NNN.NNN......'],
  loot: ['..YY..', '.YYYY.', '.YYYY.', 'YYYYYY', 'YYYYYY', '..YY..'],
  lootBack: ['...YY.', '.YYYYY', 'YYYYYY', 'YYYYY.', '.YYY..', '.Y....'],
  broom: ['SSSSS.......', 'SSSSSSKKKKKK', 'SSSSSSKKKKKK', 'SSSSS.......'],
  dust: ['....W...', '.W....W.', 'WWW.WWWW'],
  // Seen from further away: the street, at night.
  houses: [
    '....HH......HH........HH....', '...HHHH....HHHH.....HHHHHH..', '..HHHHHH..HHHHHH...HHHHHHHH.', '.HHHHHHHH.HHHHHH..HHHHHHHHHH', ...Array<string>(7).fill('HH..HH..HHHH..HH..HH..HH..HH'),
  ],
  light: ['LL', 'LL', 'LL'],
  small: ['', '....OOO.......', '.NNOO.OO......', '.NNO.OOO......', '.....OOO....OO', '.YY..OOOOOOOO.', 'YYYY.OOOOOOOO.', 'YYYY..OOOOOO..', '.YY....OOOO...', '......NN..NN..', '......NN..NN..', '.....NNN.NNN..'],
  smallRings: ['', '....OOO.......', '.NNOO.OO......', '.NNOO.OO....O.', 'YY...OOO...OO.', 'YYYY.OOOOOOOO.', '.YYY.OOO..OOO.', 'YY....OOOOOO..', '.......OOOO...', '......NN..NN..', '......NN..NN..', '.....NNN.NNN..'],
  boot: ['KKKK....', 'KKKK....', 'KKKK....', 'KKKKKK..', 'KKKKKKKK', 'KK...KKK'],
} satisfies Special['props'])

type Name = keyof ReturnType<typeof props>
const ROPE: Placed = ['rope', 1, 0]
/** The bell in its bill. */
const HELD: Placed = ['bell', 8, 15]
const swings = (way: 'left' | 'right'): Placed => (way === 'left' ? ['swung', 5, 15] : ['swung', 11, 15, 'flip'])
const rings = (way: 'left' | 'right', body: HalfRows, din: 'din' | 'louder', lift = 0): SceneStep => {
  const [prop, x, y, flip] = swings(way)
  return { ...both(body), eyes: way === 'left' ? 'smiling' : 'open', lift, over: [[din, -2, 0, flip], flip ? [prop, x, y - lift, flip] : [prop, x, y - lift]], ms: 80 }
}
const run = (pose: 'runs' | 'strides', x: number, behind: readonly Placed[] = []): SceneStep => ({ isGone: true, over: [...behind, [pose, x, 8], [pose === 'runs' ? 'loot' : 'lootBack', x - 2, 14]], ms: 80 })

/** The windows, in the order they wake. */
const WINDOWS = [[10, 8], [4, 4], [22, 4], [0, 8], [18, 8], [10, 4], [4, 8], [22, 8], [0, 4], [18, 4]] as const
const street = (awake: number, goose: Extract<Name, 'small' | 'smallRings'>, x: number, ms: number, flying: readonly Placed[] = []): SceneStep => ({
  isGone: true,
  over: [['houses', -2, 0], ...WINDOWS.slice(0, awake).map(([at, y]): Placed => ['light', at, y]), [goose, x, 12], ...flying],
  ms,
})

/** Steals a bell and runs. Nobody is after it any more, all is quiet, and that will not do. */
export const ENCORE: Special = {
  palette: { Y: '#ffe23a', H: '#59618c', L: '#ffe9a3' },
  props,
  steps: () => [
    { x: 2, eyes: 'left', over: [ROPE, ['bell', -2, 12]], ms: 200 },
    { x: 2, eyes: 'right', over: [ROPE, ['bell', -2, 12]], ms: 160 },
    { ...halved(NECK_OUT), eyes: 'none', x: 2, lift: 2, behind: [ROPE, ['bell', -2, 12]], ms: 160 },
    { ...halved(NECK_OUT), eyes: 'none', x: 4, lift: 2, behind: [['taut', -2, 0], ['swung', 2, 12, 'flip']], ms: 120 },
    { ...both(WINGS_UP), eyes: 'open', over: [['torn', 1, 0], HELD], ms: 160 },
    run('runs', 6),
    run('strides', 2, [['broom', 20, 4]]),
    run('runs', -2, [['broom', 16, 8], ['dust', 18, 20]]),
    run('strides', -8, [['broom', 14, 4], ['dust', 12, 20]]),
    run('runs', -14, [['broom', 10, 12], ['dust', 6, 20]]),
    // The street is asleep.
    street(0, 'small', 16, 160),
    street(0, 'small', 8, 160),
    { eyes: 'left', over: [HELD], ms: 160 },
    { eyes: 'right', over: [HELD], ms: 160 },
    rings('left', WINGS_OUT, 'din'),
    rings('right', WINGS_UP, 'louder', 4),
    rings('left', WINGS_DOWN, 'din'),
    rings('right', WINGS_UP, 'louder', 4),
    street(1, 'smallRings', 8, 120),
    street(3, 'small', 8, 120),
    street(6, 'smallRings', 8, 120),
    street(10, 'small', 8, 160, [['boot', 0, 12]]),
    rings('left', WINGS_UP, 'louder', 4),
    rings('right', WINGS_DOWN, 'din'),
    rings('left', WINGS_UP, 'louder', 4),
    rings('right', WINGS_OUT, 'din'),
    { ...both(WINGS_DOWN), eyes: 'left', over: [HELD], ms: 160 },
    // Good night.
    street(5, 'small', 8, 120),
    street(1, 'small', 8, 120),
    street(0, 'small', 8, 240),
    { eyes: 'boredLeft', over: [HELD], ms: 200 },
    { eyes: 'smiling', over: [swings('right')], ms: 120 },
    street(10, 'smallRings', 8, 240),
    { left: WING_OVER, eyes: 'right', behind: [['loot', 2, 16]], over: [['boot', 18, 0]], ms: 160 },
    { left: WING_OVER, eyes: 'smiling', behind: [['loot', 2, 18]], ms: 200 },
    { ms: 160 },
  ],
}
