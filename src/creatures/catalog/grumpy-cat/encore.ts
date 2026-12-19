import { CLEAR, mirrored } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Placed, Special } from '../../model/scene'

const EARS_BACK: HalfRows = { 0: '..........', 1: '..........', 2: 'OOO.......', 3: '.O.OOO....' }
/** An ear turned to a sound. */
const EAR_OUT: HalfRows = { 0: '..........', 1: 'OO........', 2: 'O.OO......', 3: '.O..O.....', 4: '..O..OOOOO' }

/** What is under its chin is in the box. */
const IN_BOX: HalfRows = { 14: '..OO......', 15: '....O.....', 16: '.....O....', 17: '.....O....', 18: '.....O....', 19: '.....O....' }
const HIDDEN: HalfRows = { 14: '..........', 15: '..........', 16: '..........', 17: '..........', 18: '..........', 19: '..........' }

/** Long and thin, as it pours in. */
const THIN: HalfRows = {
  0: '...O......', 1: '...OO.....', 2: '...O.O....', 3: '...O..O...', 4: '...O...OOO', 5: '...O......',
  6: '..O.OOOO..', 7: '..O.....O.', 8: '..O.......', 9: '..O.......', 10: '..O.......', 11: '..O......N', 12: '..O.....MM', 13: '...O...M..',
  14: '...O......', 15: '....O.....', 16: '.....O....', 17: '.....O....', 18: '.....O....', 19: '.....O....',
}

/** What does not fit in the box is in its cheeks. */
const PUFFED: HalfRows = {
  ...HIDDEN,
  5: '.OO.......', 6: 'O...OOOO..', 7: 'O.......O.', 8: '.O..........', 9: 'O...........', 10: 'O...........', 11: 'O..........N', 12: 'O.........MM', 13: '.O.......M..', 14: '.OO.......',
}

/** Every hair on end. */
const BRISTLING: HalfRows = {
  4: '.OO...OOOO', 5: 'OOO.......', 7: 'O.......O.', 8: 'O...........', 9: '.OO.........', 10: 'O...........', 11: '.OO........N',
  13: 'OOO....M..', 14: '.OO.......', 15: 'O..O......', 16: 'OOO.......', 17: '..O..OO...', 18: 'OOO.O..O..',
}

/** Loafing: no paw is to be seen. */
const LOAF: HalfRows = { 14: '.O........', 15: '.O........', 16: 'O.........', 17: 'O.........', 18: '.O........', 19: '..OOOOOOOO' }

/** A quarter of a bang as large as the frame. */
const BANG: Grid = ['S..........S', 'SS.........S', '.SSS......SS', '..SSSS....SS', '..SSSSSS.SSS', '...SSSSSSSSS', '...SSSSSSSSS', '....SSSSSSSS', 'SS..SSSSSSSS', 'SSSSSSSSSSSS', '...SSSSSSSSS', '....SSSSSSSS']

const boxed = (rows: Grid): Grid => rows.map(row => row.replace(/[^.].*[^.]/, inside => inside.replaceAll('.', CLEAR)))

const props = () => ({
  box: ['CC............CC', '.CCC........CCC.', '..CCCCCCCCCCCC..', '..CCCCCCCCCCCC..', '..CCCCKKKKCCCC..', '..CCCCKKKKCCCC..', '..CCCCKKKKCCCC..', '..CCCCCCCCCCCC..'],
  /** It had to give a little. */
  bulging: ['CC............CC', 'CCCC........CCCC', 'CCCCCCCCCCCCCCCC', 'CCCCCCCCCCCCCCCC', 'CCCCCCKKKKCCCCCC', 'CCCCCCKKKKCCCCCC', 'CCCCCCKKKKCCCCCC', '.CCCCCCCCCCCCCC.'],
  bursting: ['.CC..............CC.', 'CCCC............CCCC', 'CCCCCCCCCCCCCCCCCCCC', 'CCCCCCCCCCCCCCCCCCCC', 'CCCCCCCCKKKKCCCCCCCC', 'CCCCCCCCKKKKCCCCCCCC', 'CCCCCCCCKKKKCCCCCCCC', '.CCCCCCCCCCCCCCCCCC.'],
  crack: ['.. .', '.  .', '. ..', '  ..', '. ..', '.  .', '.. .', '. ..'],
  paw: boxed(['.OO.', 'OOOO', 'OOOO', 'OOOO']),
  tail: ['.OO.', 'OOOO', 'O.OO', '..OO', '.OO.', '.OO.', '.OO.', '..OO'],
  tailBent: ['....', '.OOO', 'OOOO', 'OO..', 'OO..', '.OO.', '.OO.', '..OO'],
  bang: mirrored([...BANG, ...[...BANG].reverse()]),
  /** Its sides go their own ways. */
  sides: ['CCC..............CCC', 'CCCC............CCCC', '.CCCC..........CCCC.', '..CC............CC..'],
  scraps: ['..CC...C.....C..CC..', '.CCCC....C......CCC.', '..CC...........C....', 'C......C....C.....CC'],
  lid: ['..CCCCCCCC..', 'CCCCCCCCCCCC', 'CCCCCCCCCCCC', '............'],
  lidTilted: ['........CCCC', '....CCCCCCCC', 'CCCCCCCCCC..', 'CCCC........'],
  /** What is left of it, round the cat: two sides stand, and the front is torn. */
  ruin: ['CC....................CC', 'CCC..................CCC', '.CCC................CCC.', '.CCC................CCC.', '..CCCC..CC......CC.CCC..', '..CCCCCCCCC...CCCCCCCC..', '..CCCCCCCCCC.CCCCCCCCC..', '..CCCCCCCCCCCCCCCCCCCC..'],
  ruinLeft: ['CC......................', 'CCC.....................', '.CCC....................', '.CCC....................', '..CCCC..CC......CC......', '..CCCCCCCCC...CCCCCCC...', '..CCCCCCCCCC.CCCCCCCCCCC', '..CCCCCCCCCCCCCCCCCCCCCC'],
  flat: ['CC......................', 'CCCCCC.CC......CC.CCCCCC', 'CCCCCCCCCCC..CCCCCCCCCCC'],
} satisfies Special['props'])

const at = (name: 'box' | 'bulging' | 'bursting', x = 0): Placed => [name, name === 'bursting' ? x : x + 2, 16]
const both = (rows: HalfRows) => ({ left: rows, right: rows })
const RUIN: Placed = ['ruin', -2, 16]
const LEFT: Placed = ['ruinLeft', -2, 16]

/** A box that is far too small. It fits, says the cat, until the box says otherwise. It stays where it is. */
export const ENCORE: Special = {
  props,
  steps: () => [
    { eyes: 'left', over: [['box', -14, 16]], ms: 120 },
    { ...both(EARS_BACK), eyes: 'left', x: 4, over: [['box', -8, 16]], ms: 100 },
    { left: EAR_OUT, eyes: 'left', x: 8, over: [['box', -4, 16]], ms: 200 },
    { eyes: 'boredLeft', x: 8, over: [['box', -4, 16]], ms: 200 },
    { left: EARS_BACK, eyes: 'open', x: 8, over: [['box', -4, 16]], ms: 160 },
    // In it goes, as cats do.
    { ...both({ ...EARS_BACK, ...IN_BOX }), eyes: 'closed', x: 8, over: [['box', -4, 16]], ms: 80 },
    { ...both(THIN), lift: 4, over: [at('box')], ms: 120 },
    { ...both({ ...THIN, ...EARS_BACK }), eyes: 'smiling', over: [at('box')], ms: 120 },
    { ...both({ ...THIN, ...EARS_BACK }), eyes: 'smiling', x: 2, over: [at('bulging')], ms: 80 },
    { ...both({ ...EARS_BACK, ...HIDDEN }), eyes: 'closed', x: -2, over: [at('box', -2)], ms: 80 },
    { ...both({ ...EARS_BACK, ...HIDDEN }), eyes: 'closed', x: 2, over: [at('bulging')], ms: 80 },
    { ...both(HIDDEN), eyes: 'boredLeft', over: [at('bulging')], ms: 200 },
    // What goes in on one side comes out on the other.
    { left: HIDDEN, right: { ...EAR_OUT, ...HIDDEN }, eyes: 'right', over: [['tail', 18, 12], at('bulging')], ms: 120 },
    { left: HIDDEN, right: { ...EAR_OUT, ...HIDDEN }, eyes: 'right', over: [['tailBent', 18, 12], at('bulging')], ms: 120 },
    { left: { ...EAR_OUT, ...HIDDEN }, right: { ...EARS_BACK, ...HIDDEN }, eyes: 'left', over: [at('bulging'), ['paw', -2, 16]], ms: 120 },
    { ...both(PUFFED), eyes: 'closed', over: [at('bulging')], ms: 80 },
    { ...both({ ...PUFFED, ...EARS_BACK }), eyes: 'closed', x: 2, over: [at('bursting')], ms: 80 },
    { ...both(PUFFED), eyes: 'closed', x: -2, over: [at('bursting')], ms: 80 },
    // It fits. Nobody is to breathe.
    { ...both(PUFFED), over: [at('bursting')], ms: 280 },
    { left: PUFFED, right: { ...PUFFED, ...EAR_OUT }, eyes: 'right', over: [at('bursting'), ['crack', 14, 16]], ms: 120 },
    { left: { ...PUFFED, ...EAR_OUT }, right: PUFFED, eyes: 'left', over: [at('bursting'), ['crack', 14, 16], ['crack', 2, 16, 'flip']], ms: 120 },
    { isGone: true, over: [['bang', -2, 0], ['sides', 0, 16]], ms: 80 },
    { ...both(BRISTLING), lift: 4, over: [['sides', 0, 0], ['scraps', 0, 20]], ms: 80 },
    { ...both(BRISTLING), behind: [['lid', 4, 0]], over: [RUIN], ms: 80 },
    { ...both(EARS_BACK), eyes: 'closed', behind: [['scraps', 0, 0]], over: [RUIN], ms: 160 },
    { eyes: 'open', over: [RUIN], ms: 240 },
    { right: EAR_OUT, eyes: 'right', over: [LEFT], ms: 160 },
    { eyes: 'boredLeft', over: [LEFT], ms: 160 },
    // And there is the lid.
    { ...both(EARS_BACK), eyes: 'open', over: [['lidTilted', 4, 0], LEFT], ms: 80 },
    { ...both(EARS_BACK), eyes: 'closed', over: [['lid', 4, 4], LEFT], ms: 120 },
    { ...both(EARS_BACK), eyes: 'boredLeft', over: [['lid', 4, 4], LEFT], ms: 280 },
    { ...both({ ...EARS_BACK, ...LOAF }), eyes: 'smiling', over: [['lid', 4, 4], ['flat', -2, 21]], ms: 360 },
    { ...both(LOAF), eyes: 'smiling', over: [['flat', -2, 21]], ms: 160 },
    { eyes: 'closed', over: [['flat', -2, 21]], ms: 120 },
    { ms: 160 },
  ],
}
