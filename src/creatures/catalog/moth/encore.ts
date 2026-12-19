import { once } from '../../model/late'
import { CLEAR, mirrored } from '../../model/scene'
import { pose, props as lamps } from './special'
import type { Gaze } from '../../model/recipe'
import type { Grid } from '../../model/creature'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** Dots of silk in each row of the cocoon, from its thread down. */
const WIDTHS = [2, 2, 6, 10, 14, 16, 16, 18, 18, 20, 20, 20, 20, 20, 20, 20, 20, 18, 18, 16, 14, 8]
/** Wound round and round: the gaps run down to the right. */
const COCOON = once((): Grid => WIDTHS.map((width, y) => {
  const side = '.'.repeat((20 - width) / 2)
  const silk = Array.from({ length: 20 }, (_, x) => (y > 2 && (y * 3 - x + 20) % 12 < 2 ? CLEAR : 'C')).join('')
  return side + silk.slice(side.length, 20 - side.length) + side
}))
/** The silk from that row down. */
const from = (row: number): Grid => COCOON().map((silk, at) => (at < row ? '' : silk))
/** The light is on in there, and somebody splendid stands before it. */
const shadowed = (shadow: Grid): Grid => WIDTHS.map((width, y) => {
  const side = '.'.repeat((20 - width) / 2)
  const row = (shadow[y] ?? '').padEnd(20, '.')
  return side + [...row].map(key => (key === '.' ? 'G' : CLEAR)).join('').slice(side.length, 20 - side.length) + side
})

/** As it was, and as it is. */
const PHOTO: Grid = [
  'FFFFFFFFFFFFFF',
  'FFFFFFFFFFFFFF',
  'FFOO      OOFF',
  'FF OBBBBBBO FF',
  'FF  BBBBBB  FF',
  'FF  BBBBBB  FF',
  'FFWW      WWFF',
  'FFWWEE  EEWWFF',
  'FFWWEE  EEWWFF',
  'FFWW      WWFF',
  'FFWWBBBBBBWWFF',
  'FFWWBBBBBBWWFF',
  'FFW BBBBBB WFF',
  'FF   OOOO   FF',
  'FFFFFFFFFFFFFF',
  'FFFFFFFFFFFFFF',
  'FFFFFFFFFFFFFF',
  'FFFFFFFFFFFFFF',
]

const props = once(() => {
  const { rays, raysMore } = lamps()
  return {
    rays,
    raysMore,
    photo: PHOTO,
    belt: from(16).slice(0, 20),
    toChest: from(13),
    toChin: from(11),
    /** Only its eyes look out. */
    slit: COCOON().map((silk, at) => (at > 6 && at < 11 ? silk.slice(0, 4) + '............' + silk.slice(16) : silk)),
    cocoon: COCOON(),
    bump: ['...CC', '..CCC', '.CCCC', 'CCCCC', 'CCCCC', '.CCCC', '..CCC', '...CC'],
    shadow: shadowed(['', '', '', '', '', '.....X........X....', '......X......X.....', '.......X....X......', '..XXX...X..X...XXX.', '..XXXXX..XX..XXXXX.', '..XXXXXX.XX.XXXXXX.', '...XXXXXXXXXXXXXX..', '....XXXXXXXXXXXX...', '.......XXXXXX......', '.....XXXXXXXXXX....', '....XXXXX..XXXXX...', '....XXXX....XXXX...', '.....XX......XX....']),
    shadowUp: shadowed(['', '', '', '', '', '...XXX.X....X.XXX..', '...XXXX.X..X.XXXX..', '...XXXXX.XX.XXXXX..', '....XXXX.XX.XXXX...', '.....XXXXXXXXXX....', '......XXXXXXXX.....', '.......XXXXXX......', '......XXXXXXXX.....', '......XXX..XXX.....', '......XX....XX.....']),
    crack: ['..  .', '.  ..', '.   .', '...  ', '..   ', '.  ..', '  ...', '   ..', '..  .', '...  '],
    crackLong: ['..  ..', '...  .', '..  ..', '.   ..', '.  ...', '..   .', '....  ', '...   ', '..   .', '.   ..', '.  ...', '..  ..', '...   ', '....  ', '...  .', '..  ..', '...  .', '...   '],
    half: ['.....CC.', '...CCCC.', '..CCC.C.', '.CCCCC..', '.CC.CCC.', 'CCCCCC..', 'CCCC.C..', 'CC.CCCCC', 'CCCCC.C.', 'CCC.CC..', '.CCCCCC.', '.CCC.C..', '..CCCC..', '...CC...'],
    scraps: ['CC....C.', '.CC...CC', '......C.', '..CC....', '...CC...', 'C.......', 'CC...CC.', '......CC'],
    flash: mirrored(['FF............FF', '.FFF..........FF', '...FFF........FF', '.....FF.........', '................', '................', '................', 'FFFF............', 'FFFF............', '................', '................', '................', '.....FF.........', '...FFF..........', '.FFF............', 'FF..............']),
    arrow: ['G...', 'GG..', 'GGG.', 'GGGG', 'GGGG', 'GGG.', 'GG..', 'G...'],
    bow: ['CC    CC', 'CCC  CCC', 'CCCCCCCC', 'CC    CC'],
  } satisfies Special['props']
})

const moth = (parts: Parameters<typeof pose>[0], eyes: Gaze, ms: number, over: readonly Placed[] = [], behind: readonly Placed[] = []): SceneStep => ({ ...pose(parts), eyes, over, behind, ms })
const hidden = (ms: number, ...over: Placed[]): SceneStep => ({ isGone: true, over, ms })
const FLASH: readonly Placed[] = [['flash', -2, 4]]
const BEFORE: Placed = ['photo', -2, 2]
const AFTER: Placed = ['photo', 16, 2]

/** It has its picture taken and spins itself in. Something splendid moves in there, the cocoon bursts, and out comes the very same moth. The two pictures prove it. */
export const ENCORE: Special = {
  palette: { C: '#aab8ee' },
  props,
  steps: () => [
    moth({ feelers: ['half', 'rest'], wings: ['half', 'rest'] }, 'left', 120),
    moth({ feelers: 'up', wings: 'half' }, 'smiling', 120),
    moth({ feelers: 'up', wings: 'half' }, 'closed', 80, FLASH),
    moth({ feelers: 'half' }, 'open', 240, [['photo', 6, 2]]),
    moth({ feelers: 'spread', wings: 'down' }, 'closed', 80, [['photo', -12, -6]]),
    // Round and round.
    moth({ feelers: 'out', wings: 'up', turn: -2 }, 'left', 100, [['belt', 4, 2]]),
    moth({ feelers: ['up', 'spread'], wings: ['none', 'up'], turn: 2 }, 'right', 80, [['toChest', 4, 2]]),
    moth({ feelers: ['spread', 'up'], wings: 'none', turn: -2 }, 'left', 80, [['toChin', 4, 2]]),
    moth({ feelers: 'up', wings: 'none' }, 'open', 120, [['slit', 4, 2]]),
    moth({ feelers: 'spread', wings: 'none' }, 'closed', 100, [['slit', 4, 2]]),
    moth({ feelers: 'up', wings: 'none' }, 'none', 100, [['cocoon', 4, 2]]),
    hidden(200, ['cocoon', 4, 2]),
    hidden(80, ['cocoon', 2, 2]),
    hidden(80, ['cocoon', 6, 2]),
    hidden(80, ['bump', 0, 8], ['cocoon', 4, 2]),
    hidden(80, ['bump', 23, 12, 'flip'], ['cocoon', 4, 2]),
    hidden(80, ['bump', 0, 12], ['bump', 23, 8, 'flip'], ['cocoon', 4, 2]),
    // Is that a swallowtail?
    hidden(200, ['shadow', 4, 2]),
    hidden(120, ['shadowUp', 4, 2]),
    hidden(200, ['shadow', 4, 2]),
    hidden(100, ['cocoon', 4, 2], ['crack', 11, 8]),
    hidden(100, ['cocoon', 4, 2], ['crackLong', 11, 4]),
    hidden(80, ['rays', 1, 6], ['half', 2, 4], ['half', 18, 4, 'flip']),
    moth({ feelers: 'half', wings: 'none' }, 'closed', 80, [['raysMore', 1, 4], ['half', -4, 8], ['half', 24, 8, 'flip']]),
    moth({ feelers: 'up', wings: 'up' }, 'smiling', 240, [['scraps', -2, 16], ['scraps', 22, 16, 'flip']], [['rays', 1, 0]]),
    moth({ feelers: 'out', wings: 'half' }, 'smiling', 120, [['scraps', -2, 20], ['scraps', 22, 20, 'flip']], [['raysMore', 1, 0]]),
    moth({ feelers: 'spread', wings: 'up' }, 'smiling', 120, [], [['rays', 1, 0]]),
    // Look at this wing, and at that one!
    moth({ feelers: ['out', 'half'], wings: ['half', 'rest'], turn: -2 }, 'left', 160),
    moth({ feelers: ['half', 'out'], wings: ['rest', 'half'], turn: 2 }, 'right', 140),
    moth({ feelers: 'up', wings: 'half' }, 'smiling', 100),
    moth({ feelers: 'up', wings: 'half' }, 'closed', 80, FLASH),
    hidden(120, BEFORE),
    hidden(80, BEFORE, ['photo', 18, -6]),
    hidden(80, BEFORE, ['photo', 16, 6]),
    hidden(400, BEFORE, ['arrow', 12, 8], AFTER),
    moth({ feelers: 'up', wings: 'none' }, 'right', 160, [['photo', -2, 14], ['photo', 16, 14]]),
    moth({ feelers: 'spread', wings: 'up' }, 'smiling', 120, [['photo', -2, 18], ['photo', 16, 18], ['bow', 10, 4]]),
    moth({ feelers: ['spread', 'half'], wings: 'half' }, 'smiling', 120, [['bow', 10, 4]]),
    moth({ feelers: 'half' }, 'closed', 80, [['bow', 10, 4]]),
    { ms: 160 },
  ],
}
