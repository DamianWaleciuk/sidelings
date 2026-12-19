import { CLEAR, lay, mirrored } from '../../model/scene'
import { at as placed, POSES, RAISED } from './special'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Placed, SceneStep, Special } from '../../model/scene'

// From further away, so that there is room for a body under that head: 28 dots wide, from the fifth row of the frame.
const [WIDTH, HEIGHT, TOP] = [28, 20, 4]

const EYES = {
  open: ['..EE....EE..', '..EE....EE..'],
  wide: ['..EE....EE..', '..EE....EE..', '..EE....EE..'],
  shut: ['............', '..EE....EE..'],
  left: ['.EE....EE...', '.EE....EE...'],
  down: ['............', '............', '..EE....EE..'],
} satisfies Record<string, Grid>
// Its eyes and its lips keep to characters of their own.
const FACE: Grid = ['...OOOOOO...', '.OOOOOOOHHO.', 'OOOOOOOOHHOO', 'OOO..OO.HHOO', 'OO        OO', 'OO        OO', 'OO  MMMM  OO', '.O  MMMM  O.']
const GAPING: Grid = [...FACE.slice(0, 5), 'OO  MMMM  OO', 'OO  M  M  OO', '.O  MMMM  O.']

/** From the shoulders down, in a singlet. 16 dots wide, the head over the middle of it. */
const BODIES = {
  stands: mirrored(['....OOOR', '..OOOORR', '..OO.RRR', '..OO.RRR', '..OO.RRR', '.....OO.', '.....OO.', '....OOO.']),
  /** Both hands before its chest. */
  claps: mirrored(['..OOOOOR', '..OO.OOO', '...OOOOO', '.....RRR', '.....RRR', '.....OO.', '.....OO.', '....OOO.']),
  squats: mirrored(['..OOOORR', '..OO.RRR', '..OOOOO.', '.OOO..O.']),
  strains: mirrored(['.OOOOORR', 'OOO..RRR', '..OOOOO.', 'OOO...O.']),
  /** One hand on its hip, the other one is up. */
  holds: ['..OOOORRRROOOOO.', '.OO.RRRRRRROOO..', '.OOO.RRRRRR.....', '..OOORRRRRR.....', '.....RRRRRR.....', '.....OO..OO.....', '.....OO..OO.....', '....OOO..OOO....'],
  flexes: ['O...OORRRROOOOO.', 'OO.OORRRRRROOO..', 'OOOO.RRRRRR.....', '.OO..RRRRRR.....', '.....RRRRRR.....', '.....OO..OO.....', '.....OO...OO....', '....OOO...OOO...'],
  hangs: mirrored(['....OORR', '.....RRR', '.....RRR', '.....RRR', '.....OO.', '.....OO.', '.....OO.', '.....OO.']),
  kicks: ['....OORRRROO....', '.....RRRRRR.....', '.....RRRRRR.....', '.....RRRRRR.....', '....OO..OOOOOO..', '..OOO......OOO..', 'OOO.............', 'OO..............'],
  /** At its ease, with one leg over the other. */
  lounges: ['....OORRRROO....', '.....RRRRRR.....', '.....RRRRRR.....', '.....RRRRRR.....', '.....OOOOO......', '....OOOOOOOO....', '....OO...OOO....', '...OOO..........'],
} satisfies Record<string, Grid>
/** One finger is enough. */
const FINGER: Grid = ['.O..', '.O..', '.O..', 'OOOO', 'OOOO', 'OOOO', '.OO.', '.OO.', '.OO.', '.OO.', '.OO.', '.OO.']
const HANDS: Grid = ['.OO......OO.', 'OOO......OOO', 'OO........OO', 'OO........OO']

type Small = { body: keyof typeof BODIES; eyes?: keyof typeof EYES; isGaping?: boolean; x?: number; y?: number; hands?: 'finger' | 'both' }
/** All of it, with its head at `x`, `y` of that room. */
function whole({ body, eyes = 'open', isGaping = false, x = 8, y = 4, hands }: Small): { left: HalfRows } {
  let grid: Grid = Array<string>(HEIGHT).fill('.'.repeat(WIDTH))
  if (hands === 'both') grid = lay(grid, HANDS, x, y - 4)
  grid = lay(grid, BODIES[body], x - 2, y + 8)
  grid = lay(lay(grid, isGaping ? GAPING : FACE, x, y), EYES[eyes], x, y + 4)
  if (hands === 'finger') grid = lay(grid, FINGER, x + 12, y - 3)
  return { left: Object.fromEntries(grid.map((row, line) => [line, row.slice(0, WIDTH - 2)])) }
}
const small = (parts: Small, over: readonly Placed[], ms: number): SceneStep => ({ ...whole(parts), eyes: 'none', over, ms })

const framed = (rows: Grid): Grid => rows.map(row => row.replaceAll('.', CLEAR))
const DISC: Grid = ['..DDDD..', '.DDDDDD.', 'DDDDDDDD', 'DDD..DDD', 'DDD..DDD', 'DDDDDDDD', '.DDDDDD.', '..DDDD..']
const BALLOON: Grid = ['..WWJJ..', '.WWJJJJ.', 'JWJJJJJJ', 'JWJJJJJJ', 'JJJJJJJJ', '.JJJJJJ.', '..JJJJ..', '...JJ...']
const props = () => ({
  ...POSES(),
  disc: DISC,
  bar: ['DDDDDDDDDDDDDDDD', 'DDDDDDDDDDDDDDDD'],
  /** The paint comes off. */
  peeling: ['..DDJJ..', '.DDDJJJ.', 'DDDDJJDD', 'JJDDDDDD', 'JJDDDDJJ', 'JJJJDDJJ', '.JJJDDD.', '..JJDD..'],
  chips: ['DD.....D', '...DD...', '.D....DD', '....D...'],
  balloon: BALLOON,
  /** The higher, the larger. */
  large: ['...WWJJJ..', '..WWJJJJJ.', '.WWJJJJJJJ', 'JWWJJJJJJJ', 'JWJJJJJJJJ', 'JJJJJJJJJJ', 'JJJJJJJJJJ', '.JJJJJJJJ.', '..JJJJJJ..', '...JJJJ...', '....JJ....', '...JJJJ...'],
  burst: ['J..W..J.', '.J.W.J..', '..WWW...', 'WWW.WWWW', '..WWW...', '.J.W.J..', 'J..W..J.', '...W....'],
  rag: ['.JJJ....', 'JJJJJ...', '..JJJJ.J', '....JJJJ'],
  ragWide: framed(['..JJJJ......JJ..', '.JJJJJJJ..JJJJ..', 'JJJ..JJJJJJJ....', 'JJ.....JJJ......']),
  dust: ['..WW..', 'W....W', '.WWWW.', 'W.WW.W'],
  dustMore: ['W...WW....W.', '..W....WW...', 'WWW..WW..WWW', '..WWWWWWWW..'],
  glint: ['...WW...', '...WW...', 'WWWWWWWW', '...WW...'],
  houses: [
    '........................KK..', '.KKKK...................KK..', 'KKKKKK................KKKKKK', 'KKKKKK................KKKKKK',
    'KK..KK................KK..KK', 'KKYYKK..........KKKKKKKKYYKK', 'KKYYKKKKKKKK....KKKKKKKKYYKK', 'KK..KKKKKKKK....KKKKKKKK..KK',
    'KK..KKKK..KK....KK..KKKK..KK', 'KKYYKKKKYYKK....KKYYKKKKYYKK', 'KKYYKKKKYYKK....KKYYKKKKYYKK', 'KK..KKKK..KK....KK..KKKK..KK',
  ],
  cloud: ['....WWWW....', '.WWWWWWWWW..', 'WWWWWWWWWWWW', '.WWWWWWWWWW.'],
  bird: ['..YYYY..', '.YYY..Y.', 'GYYY..YY', 'GGYYYYYY', '.YYYYYYY', 'YYYYYYY.', '..G..G..', '..G..G..'],
  birdPecks: ['GG......', '.GGYYY..', '..YY..Y.', '..YY..YY', '.YYYYYYY', 'YYYYYYY.', '..G..G..', '..G..G..'],
  // With a finger as large as its face.
  finger: framed(['..OO....', '..OO....', '..OO....', '..OO....', '..OO....', '..OO....', '..OOOOO.', 'OOOOOOOO', 'OOOOOOOO', 'O..O..OO', 'OOOOOOOO', '.OOOOOOO', '..OOOOO.', '..OOOOO.', '..OOOOO.', '..OOOOO.']),
  wind: ['.W........................W.', '.W....W................W..W.', '.W....W................W..W.', '......W................W....', '............................', '...W.....................W..', '...W.....................W..', '...W.....................W..'],
  /** The hair is all that is out of the floor. */
  hole: ['KKK..KK..KKK....KKK..KK..KKK', 'KKKKKKKKKKKKKKKKKKKKKKKKKKKK', 'KKKKKKKKKKKKKKKKKKKKKKKKKKKK', 'KKKKKKKKKKKKKKKKKKKKKKKKKKKK'],
} satisfies Special['props'])

/** Over the whole frame, with the room on both its sides. */
const at = (name: keyof ReturnType<typeof props>, x: number, y: number, flip?: 'flip'): Placed => [name, x - 2, y, flip]
/** A barbell with its bar at `y`, and what it has on its ends. */
const barbell = (y: number, ends: 'disc' | 'peeling' | 'balloon' = 'disc', tilt = 0): Placed[] => [at('bar', 6, y), at(ends, 0, y - 3 + tilt), at(ends, 20, y - 3 - tilt, 'flip')]
const LARGE = [at('bar', 6, 3), at('large', -2, 0), at('large', 20, 0, 'flip')]
const near = (pose: keyof ReturnType<typeof POSES>, y: number, over: readonly Placed[], ms: number): SceneStep => ({ isGone: true, over: [placed(pose, 0, y), ...over], ms })

/** Lifts a barbell with one finger. No wonder: the discs are balloons under their paint, and they lift it. */
export const ENCORE: Special = {
  palette: { J: '#ff6175' },
  props,
  steps: () => [
    { left: RAISED(), ms: 80 },
    near('swept', 0, [at('finger', 20, 8)], 160),
    near('anvil', 0, [at('finger', 20, 4), at('glint', 18, 0)], 160),
    small({ body: 'stands', eyes: 'down' }, barbell(19), 160),
    small({ body: 'claps', eyes: 'shut' }, [...barbell(19), at('dust', 11, 4)], 100),
    small({ body: 'claps' }, [...barbell(19), at('dustMore', 8, 3)], 100),
    small({ body: 'squats', eyes: 'down', y: 8 }, barbell(19), 120),
    small({ body: 'strains', eyes: 'shut', y: 8 }, barbell(17, 'disc', 1), 100),
    small({ body: 'strains', eyes: 'wide', y: 8, x: 6, isGaping: true }, barbell(15, 'disc', -1), 80),
    small({ body: 'squats', y: 8, x: 4, hands: 'finger' }, barbell(7), 80),
    small({ body: 'holds', x: 2, hands: 'finger' }, barbell(3), 160),
    small({ body: 'flexes', x: 2, eyes: 'shut', hands: 'finger' }, [...barbell(3), at('glint', 20, 12)], 180),
    // That was easy.
    small({ body: 'holds', x: 2, hands: 'finger' }, [...barbell(3, 'peeling'), at('chips', 0, 8), at('chips', 20, 8)], 160),
    small({ body: 'flexes', x: 2, eyes: 'left', hands: 'finger' }, [...barbell(3, 'balloon'), at('chips', 0, 16), at('chips', 20, 16, 'flip')], 200),
    { ...small({ body: 'hangs', hands: 'both', eyes: 'wide' }, barbell(3, 'balloon'), 120), behind: [at('houses', 0, 12)] },
    { ...small({ body: 'kicks', hands: 'both', eyes: 'down', isGaping: true }, barbell(3, 'balloon'), 100), behind: [at('houses', 0, 16)] },
    { ...small({ body: 'hangs', hands: 'both', eyes: 'down', isGaping: true }, barbell(3, 'balloon'), 100), behind: [at('houses', 0, 20)] },
    { ...small({ body: 'kicks', hands: 'both', eyes: 'wide', isGaping: true }, barbell(3, 'balloon'), 80), behind: [at('cloud', -2, 8)] },
    { ...small({ body: 'hangs', hands: 'both', eyes: 'wide' }, barbell(3, 'balloon'), 80), behind: [at('cloud', -2, 16), at('cloud', 18, 8)] },
    // It was meant to be like this.
    { ...small({ body: 'lounges', hands: 'both' }, LARGE, 160), behind: [at('cloud', -4, 20)] },
    small({ body: 'lounges', hands: 'both', eyes: 'shut' }, [...LARGE, at('glint', 0, 16)], 120),
    small({ body: 'lounges', hands: 'both' }, [...LARGE, at('bird', 22, 12)], 120),
    small({ body: 'hangs', hands: 'both', eyes: 'wide' }, [...LARGE, at('bird', 20, 14)], 200),
    small({ body: 'kicks', hands: 'both', eyes: 'wide', isGaping: true }, [...LARGE, at('birdPecks', 20, 11)], 80),
    small({ body: 'hangs', hands: 'both', eyes: 'shut', isGaping: true }, [at('bar', 6, 3), at('large', -2, 0), at('burst', 20, 0), at('bird', 20, 16)], 80),
    small({ body: 'kicks', hands: 'both', eyes: 'wide', x: 6 }, [at('bar', 4, 3), at('large', -2, 0), at('rag', 20, 4)], 160),
    // The other one has a hole, too.
    small({ body: 'hangs', hands: 'both', eyes: 'shut', isGaping: true, x: 12 }, [at('bar', 10, 3), at('balloon', 4, 0), at('dust', 0, 8)], 80),
    small({ body: 'kicks', hands: 'both', eyes: 'shut', isGaping: true, x: 2, y: 8 }, [at('bar', 0, 7), at('balloon', 14, 4, 'flip'), at('dust', 22, 12)], 80),
    small({ body: 'hangs', hands: 'both', eyes: 'wide', isGaping: true }, [at('rag', 2, 0), at('dust', 20, 0)], 120),
    near('shocked', 0, [at('wind', 0, 0)], 120),
    near('shocked', 4, [at('wind', 0, 8)], 80),
    { isGone: true, over: [at('dustMore', -2, 8), at('dustMore', 18, 12), placed('shocked', 0, 16), at('hole', 0, 20)], ms: 120 },
    { isGone: true, over: [placed('ducks', 0, 12), at('rag', 4, 2), at('hole', 0, 20)], ms: 160 },
    { isGone: true, over: [placed('ducks', 0, 8), at('ragWide', 4, 8), at('hole', 0, 20)], ms: 200 },
    near('swept', 0, [at('ragWide', 6, 0), at('finger', 20, 8)], 160),
    near('anvil', 0, [at('ragWide', 6, 0), at('finger', 20, 8)], 240),
    { eyes: 'closed', ms: 80 },
    { ms: 160 },
  ],
}
