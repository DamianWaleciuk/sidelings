import type { Grid } from '../../model/creature'
import type { Special } from '../../model/scene'

const LEAVES: Grid = ['L...LL..L', 'LL..LL.LL', '.LL.LLLL.', '..LLLLL..', '..LLLLL..', '...LLL...']
const ROOT: Grid = ['..CCCCCC..', '.CCCCCCCC.', 'CCCCCCCCCC', 'CCCCCDDDCC', 'CCCCCCCCCC', 'CDDCCCCCCC', 'CCCCCCCCC.', '.CCCCCCCC.', '.CCCCDDCC.', '.CCCCCCC..', '..CCCCCC..', '..CDDCCC..', '..CCCCC...', '...CCCC...', '...CCC....', '....CC....', '....C.....']

const props = {
  carrot: [...LEAVES, ...ROOT],
  bitten: [...LEAVES, ...ROOT.slice(0, 2), 'CCCCCC....', 'CCCCC.....', 'CCCCCC....', 'CDDCCCC...', ...ROOT.slice(6)],
  ground: ['GGGGGGGGGGGGGGGGGGGG', 'GGGGHGGGGGGHGGGGGHGG', 'GGHGGGGGHGGGGGGGGGGG', 'GGGGGGHGGGGGHGGHGGGG'],
  dirt: ['.G....G...G.', 'G..G....G..G', '..G..GG...G.'],
  crumbs: ['C..C', '.C..', 'C..C'],
} satisfies Special['props']

/** Pulls at a tuft of leaves, and the carrot under it is larger than the rabbit. */
export const SPECIAL: Special = {
  palette: { C: '#ff8f35', D: '#d96a1c', L: '#57b35c', G: '#8a6240', H: '#6b4a2f' },
  props,
  steps: [
    { eyes: 'left', x: 8, over: [['carrot', 0, 18], ['ground', 0, 24]], ms: 450 },
    { eyes: 'closed', x: 8, over: [['carrot', 0, 16], ['ground', 0, 24]], ms: 250 },
    { eyes: 'closed', x: 10, over: [['carrot', 0, 15], ['ground', 0, 24]], ms: 250 },
    { eyes: 'closed', x: 8, over: [['carrot', 0, 14], ['dirt', 0, 21], ['ground', 0, 24]], ms: 250 },
    { eyes: 'closed', x: 10, over: [['carrot', 0, 12], ['dirt', 0, 20, 'flip'], ['ground', 0, 24]], ms: 250 },
    { eyes: 'closed', x: 10, lift: 4, over: [['carrot', 0, 1], ['dirt', 0, 16], ['dirt', 6, 20, 'flip'], ['ground', 0, 24]], ms: 180 },
    { eyes: 'left', x: 8, over: [['carrot', 0, 3], ['ground', 0, 24]], ms: 600 },
    { eyes: 'closed', mouth: 'open', x: 6, over: [['carrot', 0, 3], ['ground', 0, 24]], ms: 160 },
    { eyes: 'smiling', mouth: 'flat', x: 8, over: [['bitten', 0, 3], ['crumbs', 8, 13], ['ground', 0, 24]], ms: 180 },
    { eyes: 'smiling', mouth: 'open', x: 8, over: [['bitten', 0, 3], ['ground', 0, 24]], ms: 180 },
    { eyes: 'smiling', mouth: 'flat', x: 8, over: [['bitten', 0, 3], ['ground', 0, 24]], ms: 180 },
    { eyes: 'smiling', mouth: 'open', x: 8, over: [['bitten', 0, 3], ['ground', 0, 24]], ms: 180 },
    { eyes: 'smiling', x: 8, over: [['bitten', 0, 3], ['ground', 0, 24]], ms: 700 },
  ],
}
