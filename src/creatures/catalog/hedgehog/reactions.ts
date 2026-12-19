import { layProps } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'
import { props as scenery } from './special'

/** Spines bent every way: some lie flat, some hang, some are gone. */
const BENT_LEFT: HalfRows = {
  0: '..OO........',
  1: '....O...OOO.',
  2: '....OO.O...O',
  3: '.OO..OO.....',
  4: 'O..OO.......',
  5: '...OF.......',
  6: 'OOO.F.......',
  7: '...OF.......',
  8: '..O..FF.....',
  9: 'OO.....FF...',
  10: '..OO.....FNN',
  11: '.O.........N',
  12: 'O.O.........',
}
const BENT_RIGHT: HalfRows = {
  0: 'O.......OO..',
  1: '.O.....O..O.',
  2: '..O...O....O',
  3: '...OOO......',
  4: '...O........',
  5: 'OO..F.......',
  6: '..O.F.......',
  7: '..O.F.......',
  8: '.O...FF.....',
  9: '.O.....FF...',
  10: 'O..O.....FNN',
  11: '..O........N',
  12: '.O..........',
}

/** Leaves in three colours, each with a gap for its vein, as deep as its chin. */
const LEAVES: Grid = [
  '....LL............AA....',
  '..LLLL............AAAA..',
  '..LL.L.AA......GG.A.AA..',
  '.LL.LLAAAA....GGGGAA.AA.',
  '.L.LLAA.AA.AA.GG.GGAA.A.',
  '.LLL.A.AAALLLLGGG.G.AAA.',
  '..L.GAAAA.LL.LL.GGGGL.A.',
  'AA.GGG.A..LLL.L.GG.GGLLL',
]

/** The same as a heap, with spines that stick out on top and room for the lock. */
const HEAP: Grid = [
  '....O..O.LL..AA.O..O....',
  '.....O.OLLL..AAAO.O.....',
  '...OOO..LL.LA.AA..OOO...',
  '.....OO.LLL..AAA.OO.....',
  '...AAA            LLL...',
  '..AAAA            LLLL..',
  '.AAA.A            L.LLL.',
  '.AA.AA            LL.LL.',
  '....GG            GG....',
  '..GGGG            GGGG..',
  '.GGG.G            G.GGG.',
  '.GG.GG            GG.GG.',
  'GG.GGG            GGG.GG',
  'G.GGG.AALLLLAALLLL.GGG.G',
  '.GGGAAAALL.LAALL.LAAGGG.',
  'GG.AAA.ALLLLAALLLLA.A.GG',
]

const props = {
  ...scenery,
  heap: HEAP,
  lock: [
    '   YYYYYY   ', '  YY    YY  ', '  YY    YY  ', '  YY    YY  ',
    ' YYYYYYYYYY ', ' YYYY  YYYY ', ' YYY    YYY ', ' YYYY  YYYY ',
    ' YYYY  YYYY ', ' YYYYYYYYYY ', '            ',
  ],
  open: [
    '   YYYYYY   ', '  YY    YY  ', '  YY        ', '  YY        ', '  YY        ',
    '            ', ' YYYYYYYYYY ', ' YYYY  YYYY ', ' YYY    YYY ', ' YYYY  YYYY ', ' YYYYYYYYYY ',
  ],
  leaves: LEAVES,
  flying: ['LL..................AAA.', '.LL.................AA..', '.....................A..', '', '', 'A.......................', 'AA....................GG', '.A...................GG.'],
  leaf: ['..LL', '.LLL', 'LL.L', 'LLL.'],
} satisfies Reactions['props']

/** A heap of leaves under lock and key. It picks the lock, has a look round and shakes the leaves off. */
export const REACTIONS: Reactions = {
  palette: { A: '#e2683a', L: '#f2b441', G: '#8aa84e', Y: '#ffe27a' },
  burst: {
    palette: { S: '#ffe9c9', R: '#ff5a5a', G: '#8fd460', V: '#b79ae0', B: '#5cc8ff' },
    // Bent spines, and an apple with its stem.
    bits: [['..S', '.S.', '.S.', 'SS.', 'S..'], ['..R..', '.RRR.', 'R...R', 'R...R', '.RRR.']],
    way: 'ring',
    count: 5,
  },
  hurt: { left: BENT_LEFT, right: BENT_RIGHT, mouth: 'open' },
  grave: layProps(HEAP, props, [['lock', 6, 4]]),
  props,
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 320 },
    { isGone: true, over: [['heap', 0, 4], ['lock', 6, 7]], ms: 110 },
    { isGone: true, over: [['heap', 0, 4], ['open', 6, 6]], ms: 300 },
    { eyes: 'left', over: [['leaves', 0, 12]], ms: 350 },
    { eyes: 'right', over: [['leaves', 0, 12]], ms: 350 },
    { isGone: true, over: [['ball', 0, 4], ['leaves', 0, 12]], ms: 120 },
    { eyes: 'closed', lift: 4, over: [['flying', 0, 2], ['leaves', 0, 16]], ms: 130 },
    { lift: 4, over: [['flying', 0, 10, 'flip']], ms: 120 },
    { eyes: 'smiling', over: [['leaf', 10, 1]], ms: 420 },
    { ms: 200 },
  ],
}
