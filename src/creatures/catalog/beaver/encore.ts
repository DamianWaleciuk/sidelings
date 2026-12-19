import type { HalfRows } from '../../model/recipe'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** A paw off the ground, on its way. */
const PAW_UP: HalfRows = { 12: '...O.......WW.', 13: '.OO........WW.', 14: 'O..........WW.', 15: 'O...OO........', 16: '.OOO..O..DDDDD', 17: '.......OD.D.D.', 18: '........DD.D.D', 19: '.........DDDDD' }
export const EAR_FLAT: HalfRows = { 1: '.......OO.....', 2: '.OOOOOO.......', 3: 'O.............', 4: '.OOO..........' }
/** The water blows an ear back. */
const EAR_BLOWN: HalfRows = { 0: 'OO.......OOOOO', 1: 'O.OO...OO.....', 2: '.O..OOO.......', 3: '.OO...........', 4: '...O..........' }
/** A paw against the dam. */
const PUSH: HalfRows = { 10: 'OOOO........M...', 11: 'O............MM.', 12: 'O............WW.', 13: 'OOOOOOOO.....WW.' }
const PUSH_HIGH: HalfRows = { 6: 'OOOO............', 7: 'O.............NN', 8: 'O............NNN', 9: 'OOOO............' }
/** Very pleased with itself, its chest out. */
const PROUD: HalfRows = { 11: '.O.........MM.', 12: '.O.........WW.', 13: '.O.........WW.', 14: '..O........WW.', 15: '...O..........' }

/** From behind: no face, and all of the tail. */
const NAPE: HalfRows = { 7: '..O...........', 8: '.O............', 10: '.O............', 11: '..O...........' }
const BACK: HalfRows = { ...NAPE, 12: '...OO.......DD', 13: '.....O.....DDD', 14: '....O.....DDDD', 15: '....O....D.D.D', 16: '....O....DD.D.', 17: '....OOO..D.D.D', 18: '....O..O.DD.D.', 19: '.....OOO.DDDDD' }

/** What is left in front once the tail is elsewhere. */
export const TAIL_GONE: HalfRows = { 16: '....O.........', 17: '....O.OOO.....', 18: '....OO...O....', 19: '.....OOOOOOOOO' }
const BACK_GONE: HalfRows = { ...NAPE, ...TAIL_GONE, 12: '...OO.........', 13: '.....O........', 14: '....O.........' }
const BACK_PLUGS: HalfRows = { ...BACK_GONE, 12: 'DDDDDOO.........', 13: 'D.D.DDDO........', 14: 'DD.D.DO.........', 15: 'DDDDDDO.........' }
const PLUGS: HalfRows = { ...TAIL_GONE, 12: 'DDDDDOO......WW.', 13: 'D.D.DDDO.....WW.', 14: 'DD.D.DO......WW.', 15: 'DDDDDDO.........' }
/** The water has found another way: it is pressed flat against the dam, and all of it swells to the other side. */
const PRESSED: HalfRows = {
  1: '.....OOOO.....', 2: '.....O........', 3: '.....O........', 4: '.....O........', 5: '.....O........', 6: '.....O........', 7: '.....O......NN', 8: '.....O.....NNN', 9: '.....O........', 10: '.....O....M...',
  11: '.....O.....MM.', 12: '...DDO.....WW.', 13: '...DDO.....WW.', 14: '...DDO.....WW.', 15: '...DDO........', 16: '.....O........', 17: '.....O........', 18: '.....O........', 19: '......OOOOOOOO',
}
const FILLS: HalfRows = { 11: '.O.........MM.', 12: '.O.........WW.', 13: '.O.........WW.', 14: '.O.........WW.', 15: '.O............', 16: '.O............', 17: '.O............', 18: '..OO..........', 19: '....OOOOOOOOOO' }
const FULL: HalfRows = {
  5: '.OO...........', 6: 'O.............', 7: 'O...........NN', 8: 'O..........NNN', 9: 'O.............', 10: 'O.........M...', 11: 'O..........MM.', 12: 'O..........WW.', 13: 'O..........WW.', 14: 'O..........WW.',
  15: 'O.............', 16: 'O.............', 17: 'O.............', 18: '.OO...........', 19: '...OOOOOOOOOOO',
}

const props = {
  dark: ['.KKKKK', 'KKKKKK', 'KKKKK.', '      '],
  pale: ['HHHHH.', 'HHHHHH', '.HHHHH', '      '],
  water: ['SSSS', 'SSSS', 'SSSS', 'SSSS'],
  waves: ['S...', 'SSS.', 'SSSS', 'SSSS'],
  /** Between its teeth. */
  log: [' HHHHHHHHHHHHHHHHHH ', 'HHHHHHHHHHHHHHHHHHHH', 'HHHHHHHHHHHHHHHHHHHH', ' HHHHHHHHHHHHHHHHHH '],
  /** The stick that leaks, on its way out. */
  stick: ['.HHHHH', 'HHHHHH', 'HHHHHH', 'HHHHH.'],
  flying: ['HH......', 'HHHH....', '.HHHHH..', '...HHHHH', '.....HHH'],
  hole: ['SSSSSS', 'SSSSSS', 'SSSSSS', 'SSSSSS'],
  splash: ['S..S..S.', '..S..S..', 'S..SS..S'],
  drop: ['.S', 'SS', 'SS'],
  puddle: ['.SSSS.', 'SSSSSS'],
  jet: ['..........S.', 'SSSSSSS..S..', 'SSSSSSSSSS.S', 'SSSSSSSSSSS.', '.....SSS..S.', '........S..S'],
  jetWild: ['.......S..S.', '....SSSS.S.S', 'SSSSSSSSSS..', 'SSSSSSSS.SS.', 'SSSS.....S..', '..........SS'],
  sprayUp: ['..S....S', 'S..S.SS.', '.S.SSS..', '.SSSS...', 'SSS.....'],
  sprayDown: ['SSS.....', '.SSSS...', '..SSSS.S', 'S...SSS.'],
  spout: ['SSSS......', 'SSSSSSS...', '...SSSSS..', '.....SSSS.', '......SSS.', '.......SSS', '.......SSS', '......S.SS', '.....S.SSS', '....SSSSSS'],
  spoutWild: ['SSSSS.....', 'SSSSSSSS..', '....SSSSS.', '......SSSS', '.......SSS', '.......SSS', '........SS', '.....S..SS', '......S.SS', '...SSSSSSS'],
  dribble: ['SS..', 'SSS.', '.SS.', '..SS', '..SS', '..SS', '..SS', '.SSS'],
} satisfies Special['props']

/** So many layers with the water behind them, and what is in the place of the stick that leaks. */
const dam = (layers: number, second: 'pale' | 'hole' = 'pale'): Placed[] =>
  Array.from({ length: layers }, (_, at): Placed[] => [
    [at === layers - 1 ? 'waves' : 'water', -2, 20 - 4 * at],
    [at === 1 ? second : at % 2 === 0 ? 'dark' : 'pale', 2, 20 - 4 * at],
  ]).flat()
const WHOLE = () => dam(5)
const OPEN = () => dam(5, 'hole')
const carries = (layers: number, x: number, paw: 'left' | 'right'): SceneStep => ({ [paw]: PAW_UP, eyes: 'left', x, behind: dam(layers), over: [['log', x + 4, 16]], ms: 100 })
const throws = (layers: number, splash: number): SceneStep => ({ left: EAR_BLOWN, right: EAR_FLAT, eyes: 'left', x: 8, lift: 4, behind: dam(layers), over: [['splash', 0, splash]], ms: 120 })

/** Builds a dam, and one stick of it leaks. No paw can stop that, but the tail fits. Only that the water goes on from there. */
export const ENCORE: Special = {
  props,
  steps: () => [
    carries(1, 12, 'left'),
    carries(1, 8, 'right'),
    throws(2, 8),
    carries(2, 12, 'left'),
    carries(2, 8, 'right'),
    throws(4, 2),
    { left: PROUD, right: PROUD, eyes: 'smiling', mouth: 'open', x: 8, behind: WHOLE(), ms: 240 },
    // One drop.
    { eyes: 'left', x: 8, behind: WHOLE(), over: [['drop', 8, 16]], ms: 200 },
    { left: EAR_FLAT, eyes: 'boredLeft', x: 8, behind: WHOLE(), over: [['drop', 8, 16], ['puddle', 8, 22]], ms: 200 },
    { left: PUSH, right: EAR_FLAT, eyes: 'closed', x: 8, behind: WHOLE(), ms: 120 },
    { left: PUSH, eyes: 'smiling', x: 8, behind: WHOLE(), ms: 160 },
    { eyes: 'left', x: 10, behind: OPEN(), over: [['stick', 6, 16]], ms: 120 },
    { left: EAR_BLOWN, right: EAR_FLAT, eyes: 'closed', x: 10, behind: OPEN(), over: [['jet', 8, 14], ['flying', 16, 0]], ms: 100 },
    { left: { ...EAR_BLOWN, ...PAW_UP }, right: EAR_FLAT, eyes: 'closed', mouth: 'open', x: 12, behind: OPEN(), over: [['jetWild', 8, 14]], ms: 100 },
    // One paw, the other paw, the first one again.
    { left: PUSH, right: EAR_FLAT, eyes: 'closed', x: 8, behind: OPEN(), over: [['sprayUp', 8, 9]], ms: 120 },
    { left: { ...EAR_FLAT, ...PUSH_HIGH }, eyes: 'closed', x: 8, behind: OPEN(), over: [['sprayDown', 8, 18]], ms: 120 },
    { left: { ...EAR_BLOWN, ...PUSH }, right: EAR_FLAT, eyes: 'closed', mouth: 'open', x: 8, behind: OPEN(), over: [['sprayUp', 8, 9], ['sprayDown', 8, 19]], ms: 120 },
    { left: EAR_FLAT, right: EAR_FLAT, eyes: 'boredLeft', x: 10, behind: OPEN(), over: [['jet', 8, 14]], ms: 240 },
    // It has one thing that is wide and flat.
    { left: BACK, right: BACK, eyes: 'none', x: 10, behind: OPEN(), over: [['jetWild', 8, 14]], ms: 160 },
    { left: { ...BACK, ...EAR_FLAT }, right: BACK, eyes: 'none', x: 12, behind: OPEN(), over: [['jet', 8, 14]], ms: 120 },
    { left: BACK_PLUGS, right: { ...BACK_GONE, ...EAR_FLAT }, eyes: 'none', x: 6, behind: WHOLE(), over: [['splash', 6, 10]], ms: 120 },
    { left: PLUGS, right: TAIL_GONE, eyes: 'left', x: 6, behind: WHOLE(), ms: 200 },
    { left: { ...PLUGS, ...EAR_FLAT }, right: TAIL_GONE, eyes: 'smiling', x: 6, behind: WHOLE(), ms: 240 },
    // It gurgles.
    { left: PRESSED, right: FILLS, x: 2, behind: WHOLE(), ms: 160 },
    { left: PRESSED, right: FULL, eyes: 'right', x: 2, behind: WHOLE(), ms: 160 },
    { left: PRESSED, right: { ...FULL, ...EAR_BLOWN }, x: 2, behind: WHOLE(), ms: 160 },
    { left: PRESSED, right: { ...FULL, ...EAR_FLAT }, eyes: 'closed', mouth: 'open', x: 2, behind: WHOLE(), over: [['spout', 14, 14]], ms: 120 },
    { left: PRESSED, right: FULL, eyes: 'closed', mouth: 'open', x: 2, behind: WHOLE(), over: [['spoutWild', 14, 14]], ms: 120 },
    { left: PRESSED, right: { ...FILLS, ...EAR_FLAT }, mouth: 'open', x: 2, behind: WHOLE(), over: [['spout', 14, 14]], ms: 160 },
    { left: PLUGS, right: TAIL_GONE, eyes: 'smiling', mouth: 'open', x: 6, behind: WHOLE(), over: [['spoutWild', 18, 14]], ms: 160 },
    { left: { ...PLUGS, ...EAR_FLAT }, right: TAIL_GONE, eyes: 'smiling', mouth: 'open', x: 6, behind: WHOLE(), over: [['spout', 18, 14]], ms: 160 },
    { left: EAR_FLAT, eyes: 'smiling', over: [['dribble', 14, 14]], ms: 160 },
    { right: EAR_FLAT, eyes: 'smiling', over: [['puddle', 12, 22]], ms: 120 },
    { ms: 160 },
  ],
}
