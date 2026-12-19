import { solid } from '../../model/scene'
import { HUB, HUB_TURNED, SPARK, disk, rowsOf } from './special'
import type { Pose } from './special'
import type { Grid } from '../../model/creature'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** An old computer with its slot for a mouth: above the slot, and from there down. */
const HEAD: Grid = ['.CCCCCCCCCCCCCC.', 'CCCCCCCCCCCCCCCC', 'CCCCCCCCCCCCCCCC', 'CCCCCCCCCCCCCCCC', ...Array<string>(8).fill('CC            CC')]
const SHUT: Grid = ['CCCCCCCCCCCCCCCC', 'CC        CCCCCC', 'CC        CCCCCC', 'CCCCCCCCCCCCCCCC', 'CCCCCCCCCCCCCCCC', 'CCCCCCCCCCCCCCCC', '.CCCCCCCCCCCCCC.', '...CCC....CCC...']
const OPEN: Grid = ['CCCCCCCCCCCCCCCC', 'CC          CCCC', ...Array<string>(4).fill('CC          CCCC'), '.CCCCCCCCCCCCCC.', '...CCC....CCC...']
/** What it shows: 12 by 8 dots. */
const showing = (screen: Grid, mouth = SHUT): Grid => [...HEAD.slice(0, 4), ...screen.map(row => `CC${row.replaceAll('.', ' ')}CC`), ...mouth]
/** It wants the disk with this number. */
const asking = (digit: Grid): Grid => showing(['OSSSO.', 'O.SS.O', 'O.SS.O', 'O....O', 'O.LL.O', 'O.LL.O', 'OOOOOO', '......'].map((row, y) => row + (digit[y] ?? '......')))

const MINI: Grid = ['OOSSSSO.', 'O SSSS O', 'O SSSS O', 'O      O', 'O E  E O', 'O E  E O', 'O      O', 'O      O', 'O LLLL O', 'O LLLL O', 'O      O', 'OOOOOOOO']
const TWO: Grid = ['.GGGG.', 'GG..GG', '....GG', '...GG.', '..GG..', '.GG...', 'GGGGGG']
const THREE: Grid = ['GGGGG.', '....GG', '....GG', '.GGGG.', '....GG', '....GG', 'GGGGG.']

const props = () => ({
  looks: showing(['............', '............', '.GG...GG....', '.GG...GG....', '.GG...GG....', '............', '............', '............']),
  hungry: showing(['............', '............', '.GG...GG....', '.GG...GG....', '.GG...GG....', '............', '............', '............'], OPEN),
  chews: showing(['............', '............', '............', '............', 'GGGG....GGGG', '............', '............', '............']),
  chewsMore: showing(['............', '............', '..GG....GG..', '.GGGG..GGGG.', 'GG..GG..GGGG', '............', '............', '............'], OPEN),
  ill: showing(['G..G....G..G', '.GG......GG.', '.GG......GG.', 'G..G....G..G', '............', '..G..G..G...', '.G.GG.GG.G..', '............']),
  nods: showing(['..........GG', '.........GG.', '........GG..', 'GG.....GG...', '.GG...GG....', '..GG.GG.....', '...GGG......', '....G.......']),
  two: asking(TWO),
  three: asking(THREE),
  mini: MINI,
  miniDizzy: ['.OOOSSSS', 'OO .SSSS', 'O      O', 'O      O', 'O E    O', 'O E  E O', 'O    E O', '.O    O.', '.OLLL O.', 'O LLLL O', 'O      O', 'OOOOOOOO'],
  miniTwo: MINI.map((row, y) => (y === 8 || y === 9 ? 'O RRRR O' : row)),
  flat: ['SSOOOOOO', 'OOOOOOOO'],
  smoke: ['.KK..', 'KK.K.', '.KKK.', '..K..'],
  // Inside of the machine.
  above: ['CCCCCCCCCCCCCCCCCCCCCCCC', 'CCCCCCCCCCCCCCCCCCCCCCCC', 'CCCCCCCCCCCCCCCCCCCCCCCC', 'CCCCCCCCCCCCCCCCCCCCCCCC', 'CCCCCCCCCCCCCCCCCCCCCCCC', 'CC  CC  CC  CC  CC  CC  '],
  below: ['  CC  CC  CC  CC  CC  CC', 'CCCCCCCCCCCCCCCCCCCCCCCC', 'CCCCCCCCCCCCCCCCCCCCCCCC', 'CCCCCCCCCCCCCCCCCCCCCCCC', 'CCCCCCCCCCCCCCCCCCCCCCCC', 'CCCCCCCCCCCCCCCCCCCCCCCC'],
  needle: ['KKKKKKKKKKKKKK', 'KKKKKKKKKKKKKK', 'KK............', 'KK............'],
  spark: SPARK,
  // On its label, with a pen.
  digit: ['LL  RRRR  LL', 'LL RR  RR LL', 'LL     RR LL', 'LL    RR  LL', 'LL   RR   LL', 'LL  RR    LL', 'LL RRRRRR LL', 'LL        LL'],
  half: ['LL  RRRR  LL', 'LL RR  RR LL', 'LL     RR LL', 'LL    RR  LL', 'LLLLLLLLLLLL', 'LLLLLLLLLLLL', 'LLLLLLLLLLLL', 'LLLLLLLLLLLL'],
  pen: ['......RR', '.....RRR', '....RRR.', '...RRR..', '..RRR...', '.SRR....', '.SS.....', 'S.......'],
  query: ['.YYYY.', 'YY..YY', '...YY.', '..YY..', '......', '..YY..'],
} satisfies Special['props'])
type Prop = keyof ReturnType<typeof props>

const at = (name: Prop, x: number, y: number): Placed => [name, x - 2, y]
const wide = (ms: number, ...over: Placed[]): SceneStep => ({ isGone: true, over, ms })
const acts = (ms: number, pose: Pose, ...over: Placed[]): SceneStep => ({ left: rowsOf(solid(disk(pose)).map(row => row.replaceAll(' ', '.'))), eyes: 'none', over, ms })
/** In the machine, between its rows of teeth. */
const inside = (ms: number, pose: Pose, bite = 0, ...over: Placed[]) => acts(ms, { up: 4 + bite, high: 16 - 2 * bite, ...pose }, at('above', 0, bite - 2), at('below', 0, 20 - bite), ...over)
const turned = (back: Grid, width: number): Pose => ({ back, wide: width, shutter: { wide: 10, high: 4, hole: [2, 1, 2, 2] } })

/** A computer swallows it, grinds it and spits it out: it wants disk 2. So it writes a 2 on itself, and that works. Now it wants disk 3. */
export const ENCORE: Special = {
  palette: { C: '#cdbf95' },
  props,
  steps: () => [
    { eyes: 'right', ms: 120 },
    acts(160, { wide: 16, x: 9.5, eyes: 'wide', mouth: 'grin' }, at('looks', 18, 4)),
    wide(200, at('mini', 0, 12), at('looks', 8, 4)),
    wide(80, at('mini', 0, 8), at('hungry', 8, 4)),
    wide(80, at('hungry', 8, 4), at('mini', 5, 11)),
    wide(80, at('hungry', 8, 4), at('flat', 6, 18)),
    wide(120, at('chews', 8, 4)),
    inside(120, { wide: 18, eyes: 'wide', mouth: 'gasp' }),
    inside(80, { wide: 20, eyes: 'closed', mouth: 'flat' }, 2),
    inside(80, { wide: 14, eyes: 'closed' }),
    inside(80, turned(HUB, 18)),
    inside(80, turned(HUB_TURNED, 16)),
    inside(80, { wide: 14, eyes: 'crossed', mouth: 'frown' }),
    inside(120, { wide: 18, shutter: { high: 4 }, eyes: 'wide', look: 1, mouth: 'flat' }, 0, at('needle', 16, 4)),
    inside(80, { wide: 18, shutter: { x: -2 }, eyes: 'closed', mouth: 'frown' }, 0, at('needle', 12, 6), at('spark', 8, 8)),
    inside(80, { wide: 18, shutter: { x: 2 }, eyes: 'crossed', mouth: 'grin' }, 0, at('needle', 6, 6), at('spark', 4, 8)),
    wide(100, at('ill', 7, 4), at('smoke', 8, 0)),
    wide(80, at('ill', 8, 4), at('smoke', 16, 0)),
    wide(80, at('hungry', 8, 4), at('flat', 2, 17)),
    wide(320, at('miniDizzy', 0, 12), at('two', 8, 4)),
    acts(160, { high: 18, wide: 18, lean: 4, shutter: { x: -5, y: 2, high: 4 }, eyes: 'crossed', mouth: 'gasp' }),
    acts(200, { high: 18, eyes: 'open', look: 1, mouth: 'flat' }, at('query', 18, 0)),
    acts(120, { eyes: 'smiling', mouth: 'grin' }, at('half', 6, 16), at('pen', 14, 12)),
    acts(240, { high: 18, eyes: 'smiling', mouth: 'grin' }, at('digit', 6, 16)),
    wide(120, at('miniTwo', 0, 12), at('hungry', 8, 4)),
    wide(80, at('hungry', 8, 4), at('flat', 6, 18)),
    wide(80, at('chews', 8, 4)),
    wide(80, at('chewsMore', 8, 4)),
    wide(240, at('nods', 8, 4)),
    wide(80, at('hungry', 8, 4), at('flat', 2, 17)),
    wide(320, at('miniTwo', 0, 12), at('three', 8, 4)),
    acts(200, { high: 18, eyes: 'wide', mouth: 'gasp' }, at('digit', 6, 16)),
    acts(120, { high: 14, shutter: { high: 4 }, eyes: 'closed', mouth: 'flat' }),
    acts(120, { wide: 18, eyes: 'smiling', mouth: 'grin' }),
    { eyes: 'smiling', ms: 160 },
    { ms: 120 },
  ],
}
