import { halved, lay, mirrored } from '../../model/scene'
import { HOLDING, pose, props as scenery } from './special'
import type { Grid } from '../../model/creature'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** Seen from closer by, so that there is room on its shoulders. Nothing is in the face. */
const HEAD: Grid = mirrored([
  'H.....', 'HH.OOO', 'HHO   ', '.HO   ',
  '.O    ', 'OO    ', 'OO    ', '.O    ',
  '.O    ', '.O    ', '.O    ', '..OOOO',
])
/** A claw on each side of what it holds. */
const SHOULDERS: Grid = mirrored([
  '..OOOOOOOOOOO.', '.O............', 'O.............', 'O......OO.....', 'O.....OOOO....', 'O....OO.OO....', 'O...OO........', 'O..OO.........',
])
const SHRUGGED: Grid = mirrored([
  'OOOOOOOOOOOO..', 'O.............', 'O.............', 'O.....OO......', 'O....OOOO.....', 'O...OO.OO.....', 'O..OO.........', 'O..O..........',
])
const FACES = {
  left: ['EE....EE..', 'EE....EE..'],
  right: ['..EE....EE', '..EE....EE'],
  shut: ['', 'EEE....EEE'],
  wide: ['EEE....EEE', 'EEE....EEE'],
  half: ['EEEE..EEEE', '.EE....EE.'],
} satisfies Record<string, Grid>
const MOUTHS = {
  grin: mirrored(['W....', '.WWWW', '..W.W']),
  flat: mirrored(['..WWW', '..WWW']),
  gape: mirrored(['.WWWW', '.W...', '.WWWW']),
  small: mirrored(['...WW', '...W.', '...WW']),
} satisfies Record<string, Grid>

type Close = {
  look: keyof typeof FACES
  mouth?: keyof typeof MOUTHS
  /** Where its head leans, in dots. */
  at?: readonly [x: number, y: number]
  isShrugging?: boolean
}
/** Its head, its shoulders and what stands on them. */
function close({ look, mouth = 'flat', at: [x, y] = [0, 0], isShrugging = false }: Close, over: readonly Placed[], ms: number): SceneStep {
  const face = lay(lay(HEAD, FACES[look], 1, 5), MOUTHS[mouth], 1, 8)
  const body = lay(Array<string>(20).fill('.'.repeat(28)), isShrugging ? SHRUGGED : SHOULDERS, 0, 12)
  return { ...halved(lay(body, face, 8 + x, y)), eyes: 'none', over, ms }
}

const props = () => ({
  apple: ['....NN..', '...NN...', '.VVNNVV.', 'VVVVVVVV', 'VVVVVVVV', 'VVVVVVVV', '.VVVVVV.', '..VVVV..'],
  core: ['....N...', '.VVNNVV.', 'VVVVVVVV', '..VVVV..', '...WW...', '...WW...', 'VV.WW.VV', 'VVVWWVVV'],
  bitten: ['....NN..', '...NN...', '.VVNNVV.', '.VVVVVV.', '...VVVV.', '..VVVV..', '.VVVVVV.', '..VVVV..'],
  puff: ['.AA..AA.', 'AAAAAAAA', 'AAA..AAA', 'AA....AA', 'A......A', 'AA....AA', 'AAAAAAAA', '.AA..AA.'],
  shine: ['...EE...', 'E..EE..E', '.E....E.', '........', 'EE....EE', '........', '.E....E.', 'E..EE..E'],
  devil: ['H......H', 'HH....HH', 'HHOOOOHH', '.OOOOOO.', 'O..OO..O', 'O..OO..O', 'OOOOOOOO', '.OOOOOO.', '..OOOO..', '.OOOOOO.', 'OOOOOOOO', '..O..O..'],
  /** With its claws up, on one leg. */
  devilHops: ['H......H', 'HH....HH', 'HHOOOOHH', '.OOOOOO.', 'O..OO..O', 'O..OO..O', 'OOO..OOO', '.OO..OO.', 'O.OOOO.O', 'OOOOOOOO', '..OOOO..', '.OO..OO.'],
  halo: ['.EEEEEE.', 'E......E', '.EEEEEE.'],
  angel: ['.WWWWWW.', 'W..WW..W', 'W..WW..W', 'WWWWWWWW', '..JJJJ..', 'WWJJJJWW', 'WWJJJJWW', 'W.JJJJ.W'],
  angelFlaps: ['.WWWWWW.', 'W..WW..W', 'W..WW..W', 'WWWWWWWW', 'WWJJJJWW', 'WWJJJJWW', '..JJJJ..', '..JJJJ..'],
  hornlets: ['H......H', 'HH....HH', 'HH....HH', '.H....H.'],
  feathers: ['W...W...', '.W...WW.', '...W....', 'WW....W.'],
  /** Over one horn of the large one. */
  worn: ['..EEEEEE', 'EE....EE', 'E....EE.', 'EEEEEE..'],
  raised: scenery().raised,
} satisfies Special['props'])

const APPLE: Placed = ['apple', 8, 16]
const DEVIL: Placed = ['devil', -2, 4]
const HOPS: Placed = ['devilHops', -2, 0]
const ANGEL: readonly Placed[] = [['halo', 18, 4], ['angel', 18, 8, 'flip']]
const FLAPS: readonly Placed[] = [['halo', 18, 0], ['angelFlaps', 18, 4, 'flip']]
/** The other one, as it is. */
const TWIN: Placed = ['devil', 18, 4, 'flip']
const TWIN_HOPS: Placed = ['devilHops', 18, 0, 'flip']

/** An apple, and a good and a bad adviser on its shoulders. The good one has horns under its halo, and between them they eat the apple. */
export const ENCORE: Special = {
  palette: { N: '#b07a4a', J: '#9fd8ff' },
  props,
  steps: () => [
    { ...pose({ arms: 'down', look: 'left', mouth: 'flat' }), eyes: 'none', over: [['apple', -2, 0]], ms: 100 },
    { ...pose({ head: 'alert', arms: 'up', look: 'large', mouth: 'gape' }), eyes: 'none', over: [['apple', 0, 12]], ms: 80 },
    { ...pose({ arms: 'holds', look: 'large', mouth: 'broad', body: 'crouches' }), eyes: 'none', over: [APPLE], ms: 200 },
    close({ look: 'wide', mouth: 'grin' }, [APPLE], 120),
    close({ look: 'wide', mouth: 'gape', at: [0, 4] }, [APPLE], 120),
    // One of them turns up, and is all for it.
    close({ look: 'left', mouth: 'gape', at: [0, 4] }, [APPLE, ['puff', -2, 8]], 80),
    close({ look: 'left', mouth: 'small' }, [APPLE, DEVIL], 160),
    close({ look: 'left', mouth: 'grin', at: [2, 0] }, [APPLE, HOPS], 120),
    close({ look: 'half', mouth: 'grin', at: [2, 0] }, [APPLE, DEVIL], 120),
    close({ look: 'wide', mouth: 'gape', at: [0, 4] }, [APPLE, HOPS], 120),
    close({ look: 'right', mouth: 'gape', at: [0, 4] }, [APPLE, DEVIL, ['shine', 18, 8]], 80),
    // The other one is against it.
    close({ look: 'right', mouth: 'small' }, [APPLE, DEVIL, ...ANGEL], 200),
    close({ look: 'right' }, [APPLE, DEVIL, ...FLAPS], 120),
    close({ look: 'shut', isShrugging: true }, [APPLE, DEVIL, ...ANGEL], 120),
    close({ look: 'left', mouth: 'grin' }, [APPLE, HOPS, ...ANGEL], 100),
    close({ look: 'right', isShrugging: true }, [APPLE, DEVIL, ...FLAPS], 100),
    close({ look: 'left', mouth: 'gape', at: [0, 4] }, [APPLE, HOPS, ...ANGEL], 80),
    close({ look: 'right', mouth: 'small', isShrugging: true }, [APPLE, DEVIL, ...FLAPS], 80),
    close({ look: 'shut', at: [0, 4], isShrugging: true }, [APPLE, DEVIL, ...ANGEL], 200),
    // It is looking the other way just then.
    close({ look: 'left' }, [APPLE, DEVIL, ['hornlets', 18, 4], ['angel', 18, 8, 'flip'], ['halo', 18, 0]], 240),
    close({ look: 'left', mouth: 'small' }, [APPLE, DEVIL, ['hornlets', 18, 4], ['angelFlaps', 18, 8, 'flip'], ['halo', 18, 17]], 160),
    close({ look: 'left', mouth: 'small', isShrugging: true }, [APPLE, DEVIL, TWIN, ['feathers', 18, 16]], 120),
    close({ look: 'right', mouth: 'small' }, [APPLE, DEVIL, TWIN], 280),
    close({ look: 'left', isShrugging: true }, [APPLE, DEVIL, TWIN], 120),
    close({ look: 'wide', mouth: 'gape', isShrugging: true }, [APPLE, HOPS, TWIN_HOPS], 160),
    // Of one mind, and of one appetite.
    close({ look: 'wide', mouth: 'gape', isShrugging: true }, [APPLE, ['devilHops', 0, 8], ['devilHops', 16, 8, 'flip']], 80),
    close({ look: 'shut', mouth: 'small', isShrugging: true }, [['bitten', 8, 16], ['devil', 0, 12], ['devilHops', 16, 8, 'flip']], 100),
    close({ look: 'wide', mouth: 'small', isShrugging: true }, [['core', 8, 16], ['devilHops', 0, 8], ['devil', 16, 12, 'flip']], 100),
    close({ look: 'wide', isShrugging: true }, [['core', 8, 16], ['puff', -2, 8], ['puff', 18, 8]], 120),
    { ...pose({ head: 'meek', arms: 'holds', look: 'left', mouth: 'flat' }), eyes: 'none', over: [['core', 8, 16]], ms: 160 },
    { ...pose({ head: 'meek', arms: 'holds', look: 'right', mouth: 'flat', body: 'tiptoe' }), eyes: 'none', over: [['core', 8, 16]], ms: 120 },
    // All that is left of the good one fits.
    { ...pose({ head: 'alert', arms: ['down', 'hip'], look: 'large', mouth: 'flat' }), eyes: 'none', over: [['worn', 16, 0], ['core', -2, 16]], ms: 120 },
    { ...pose({ at: [0, 4], body: 'crouches', arms: ['behind', 'hip'], look: 'left', mouth: 'whistle' }), eyes: 'none', over: [['worn', 16, 4]], ms: 160 },
    { ...pose({ arms: 'holds', front: HOLDING, look: 'smiling', mouth: 'broad' }), eyes: 'none', over: [['worn', 16, 0]], ms: 240 },
    { ...pose({ arms: 'holds', front: HOLDING, look: 'smiling' }), eyes: 'none', ms: 100 },
    { ms: 160 },
  ],
}
