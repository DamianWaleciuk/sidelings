import { once } from '../../model/late'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import { CLEAR, halved, layProps, mirrored } from '../../model/scene'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** Poses are put together on a canvas as wide as the frame. */
const [WIDTH, HEIGHT] = [24, 24]

const EAR = ['........OO..', '.......O..O.', '.......O..O.', '.......O..O.', ...Array<string>(4).fill('.......OPPO.'), '.......O..O.']
/** Standing off, as it gets a fright. */
const STIFF = ['...OOOO.....', '..O....OO...', '..OOO....O..', '.....OO...O.', '.......O..O.']
const CHEEK = 'O.......'

const parts = once(() => ({
  // From the top of the head to the chin. The eyes come over it.
  head: mirrored(['..O....O', '.O......', ...Array<string>(5).fill(CHEEK), 'O.PP...N', CHEEK, '.O......', '.O......']),

  // Ears, as wide as the canvas, to stand on the head.
  up: mirrored(EAR),
  /** Blown to the right, as high as the others. */
  swept: mirrored(EAR).map((row, at) => ('.'.repeat(at < 3 ? 3 : at < 5 ? 2 : at < 7 ? 1 : 0) + row).slice(0, WIDTH)),
  /** Folded, for a head that is high up. */
  bent: mirrored(['....OOOO....', '...O....O...', '....OOO..O..', '.......O.O..', '.......O..O.']),
  /** Both folded to the right, out of the way. */
  aside: ['..........OOOOO...OOOOO.', '.........O....OO.O....OO', '........O..OOO..O..OOO..', '........O.O.....O.O.....', '.......O..O...O..O......'],
  stiff: mirrored(STIFF),

  // Eyes, as wide as the head.
  open: mirrored(['....EE..', '....EE..']),
  left: ['..EE....EE......', '..EE....EE......'],
  right: ['......EE....EE..', '......EE....EE..'],
  wide: mirrored(['..EEEE..', '..E..E..', '..E..E..', '..EEEE..']),
  stare: ['.EEEE....EEEE...', '.EE.E....EE.E...', '.EE.E....EE.E...', '.EEEE....EEEE...'],
  shut: mirrored(['', '...EEE..'].map(row => row.padEnd(8, '.'))),
  smile: mirrored(['....EE..', '...E..E.']),
  shout: mirrored(['......M.', '......M.', '.......M']),
} satisfies Special['props']))

type Ears = 'up' | 'swept' | 'bent' | 'aside' | 'stiff'
type Eyes = 'open' | 'left' | 'right' | 'wide' | 'stare' | 'shut' | 'smile'
type Parts = { ears?: Ears; eyes?: Eyes; x?: number; isShouting?: boolean }

/** The head over the brim of the hat, as high as its ears ask for, or sunk by more. */
function pose({ ears = 'up', eyes = 'open', x = 0, isShouting = false }: Parts, sunk = 0) {
  const top = parts()[ears].length + sunk
  const face: Placed[] = [['head', 4 + x, top], [eyes, 4 + x, top + 3], ...(isShouting ? [['shout', 4 + x, top + 8] as const] : [])]
  return halved(layProps(Array<string>(HEIGHT).fill('.'.repeat(WIDTH)), parts(), [...face, [ears, x, sunk]]))
}

/** Read over other things: what is let through in it is wiped out. */
const solid = (rows: Grid): Grid => rows.map(row => row.replace(/[^.].*[^.]/, inside => inside.replaceAll('.', CLEAR)))

const PAW = ['.OOOOOOOOO', 'OOOOOOOOOO', 'OOOOOOOOOO', 'OO......OO']
/** His ears are pulled long, up to the paw. */
const HAIR = ['FF......FF', 'FF......FF', 'FF.AAAA.FF', 'FFAAAAAAFF']
const ARMS_DOWN = ['.SSSSSSSS.', 'SSSSSSSSSS', 'SS.SSSS.SS', 'FF.SSSS.FF']
const ARMS_OUT = ['FFSSSSSSFF', 'FFSSSSSSFF', '..SSSSSS..', '..SSSSSS..']
const STARES = ['F.EE..EE.F', 'F.EE..EE.F', 'F........F', '.F......F.']
const HAT: Grid = ['KKKKKKKKKKKKKKKKKKKKKKKK', 'KKKKKKKKKKKKKKKKKKKKKKKK', '..KKKKKKKKKKKKKKKKKKKK..', '                        ', ...Array<string>(4).fill('....RRRRRRRRRRRRRRRR....'), ...Array<string>(3).fill('....KKKKKKKKKKKKKKKK....'), '.....KKKKKKKKKKKKKK.....']

const props = once(() => ({
  hat: HAT,
  /** Nothing of what is behind it looks out at its sides. */
  stands: HAT.map(row => row.replaceAll('.', CLEAR)),
  // The little man, held by his ears.
  hangs: solid([...PAW, ...HAIR, ...STARES, ...ARMS_DOWN]),
  looks: solid([...PAW, ...HAIR, 'F..EE..EEF', 'F..EE..EEF', 'F........F', '.F......F.', ...ARMS_DOWN]),
  blinks: solid([...PAW, ...HAIR, 'F........F', 'F.EE..EE.F', 'F........F', '.F......F.', ...ARMS_DOWN]),
  yells: solid([...PAW, ...HAIR, 'F.EE..EE.F', 'F...EE...F', 'F...EE...F', '.F..EE..F.', ...ARMS_OUT]),
  kicks: solid([...PAW, ...HAIR, 'F.EE..EE.F', 'F...EE...F', 'F...EE...F', '.F..EE..F.', ...ARMS_DOWN]),
  /** Let go of, his ears are up by themselves. */
  falls: solid(['.FF....FF.', '.FF....FF.', '.FF....FF.', '.FFAAAAFF.', '.FAAAAAAF.', '.F.AAAA.F.', 'FFAAAAAAFF', 'F........F', 'F.EE..EE.F', 'F...EE...F', 'F...EE...F', '.F......F.', ...ARMS_OUT]),
  ears: [...PAW, ...Array<string>(4).fill('FF......FF')],
  arm: Array<string>(15).fill(' OOO '),
  open: ['O.OO.O', 'OOOOOO', '.OOOO.', '..OOO.'],
  wandUp: ['..YY..', 'YYYYYY', '.YYYY.', '.Y..Y.', '..WW..', '..WW..', '..WW..', '..WW..', '..WW..', '.OOOO.', 'OOOOOO', 'OOOOOO'],
  wandDown: ['...........OOO..', '...........OOOO.', '..YY..WWWWWOOOO.', 'YYYYYYWWWWWOOO..', '.YYYY...........', '.Y..Y...........'],
  star: ['.Y..', 'YYY.', '.Y..'],
  strides: ['   JJ        JJ     ', '  JJ          JJ    ', ' JJJ           JJJ  ', 'WWW             WWW '],
  passes: ['       JJ  JJ       ', '       JJ  JJ       ', '       JJ  JJ       ', '     WWWW WWW       '],
} satisfies Special['props']))

const GROUND = 16
const hat = (x = 0, y = 0): Placed => ['stands', x - 2, GROUND + y]
/** A step with its head over the brim. */
const at = (ms: number, look: Parts & { sunk?: number }, over: readonly Placed[] = [hat()]): SceneStep => ({ ...pose(look, look.sunk), eyes: 'none', lift: 4, over, ms })
/** The little man out of the hat so far that it hides this many rows of him. */
const held = (man: Placed[0], hidden = 0, x = 0): Placed[] => [['arm', 7, hidden + 2], [man, x - 2, hidden], hat(x)]
/** The hat on two legs. */
const walking = (legs: 'strides' | 'passes', x: number): Placed[] => [[legs, x, 24], ['hat', x - 2, 12]]
/** The same ears as it sits. */
const FRIGHT: HalfRows = { 0: '............', 1: '............', 2: '............', 3: '............', 4: STIFF[0]!, 5: STIFF[1]!, 6: STIFF[2]!, 7: STIFF[3]!, 8: STIFF[4]! }

/** Waves a wand and pulls something with long ears out of its hat. It is a little man, and the hat is his. */
export const ENCORE: Special = {
  palette: { K: '#5563a8', R: '#e5534b', F: '#f0b58c', A: '#9a6237', S: '#45b0d8', J: '#62b36b', W: '#e9e6f2', Y: '#ffd84f' },
  props,
  steps: () => [
    { eyes: 'left', ms: 160 },
    { left: FRIGHT, right: FRIGHT, over: [['hat', -2, -4]], ms: 80 },
    { left: FRIGHT, right: FRIGHT, eyes: 'closed', over: [['hat', -2, 8]], ms: 80 },
    at(120, { ears: 'bent', eyes: 'wide' }),
    at(120, { eyes: 'left' }),
    // Abracadabra.
    at(120, { eyes: 'right' }, [hat(), ['wandUp', 16, 4]]),
    at(80, { ears: 'swept', eyes: 'shut' }, [hat(), ['wandDown', 4, 12]]),
    at(160, { eyes: 'smile' }, [hat(), ['star', -2, 12], ['star', 0, 4], ['star', 8, 0], ['star', 14, 12], ['wandUp', 16, 4]]),
    // In with the paw, and in with the rest.
    at(120, { ears: 'bent', eyes: 'left' }),
    at(80, { ears: 'stiff', eyes: 'shut', x: -2, sunk: 4 }),
    at(120, { x: -2, sunk: 5 }, [hat(2)]),
    at(80, { ears: 'swept', x: -2, sunk: 7 }, [hat(-2)]),
    at(120, { x: -2, sunk: 7 }, [hat(2)]),
    at(80, { ears: 'swept', x: -2, sunk: 5 }),
    // Ears. It knew there would be.
    at(240, { eyes: 'smile', x: 2 }, [['arm', 7, 10], ['ears', -2, 8], hat()]),
    at(100, { eyes: 'shut', ears: 'swept', x: 2 }, held('blinks', 4, -2)),
    at(240, { eyes: 'left', x: 2 }, held('hangs', 4)),
    at(80, { eyes: 'shut', ears: 'aside', x: 4 }, held('blinks', 0, 2)),
    at(280, { eyes: 'stare', ears: 'stiff', x: 4 }, held('hangs')),
    at(200, { eyes: 'stare', ears: 'aside', x: 4 }, held('looks')),
    at(80, { eyes: 'shut', ears: 'aside', x: 4 }, held('blinks')),
    at(160, { eyes: 'stare', ears: 'bent', x: 4 }, held('looks')),
    at(80, { eyes: 'stare', ears: 'stiff', x: 4, isShouting: true }, held('yells')),
    at(80, { eyes: 'stare', ears: 'aside', x: 4, isShouting: true }, held('kicks', 0, 2)),
    at(80, { eyes: 'stare', ears: 'stiff', x: 4, isShouting: true }, held('yells')),
    at(80, { eyes: 'shut', ears: 'aside', x: 4, isShouting: true }, held('kicks', 0, 2)),
    // Back with him.
    at(80, { eyes: 'wide', ears: 'stiff', x: 4 }, [['open', 2, 0], ['falls', -2, 4], hat()]),
    at(80, { eyes: 'wide', ears: 'bent', x: 2 }, [['falls', -2, 12], hat(0, 1)]),
    at(240, { eyes: 'left' }),
    at(80, { ears: 'swept' }, [hat(0, -4)]),
    { eyes: 'left', over: walking('passes', 0), ms: 200 },
    { eyes: 'left', over: walking('strides', -4), ms: 100 },
    { eyes: 'left', over: walking('passes', -8), ms: 100 },
    { eyes: 'left', over: walking('strides', -12), ms: 100 },
    { eyes: 'left', over: walking('passes', -16), ms: 100 },
    { eyes: 'left', over: walking('strides', -20), ms: 100 },
    { eyes: 'boredLeft', ms: 200 },
    { eyes: 'closed', ms: 120 },
    { ms: 160 },
  ],
}
