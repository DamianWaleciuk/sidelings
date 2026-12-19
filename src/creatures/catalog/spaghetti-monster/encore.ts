import { CLEAR, lay, mirrored, solid } from '../../model/scene'
import { at as framed, halvesOf, pose, props as scenery } from './special'
import type { Parts } from './special'
import type { Grid } from '../../model/creature'
import type { Placed, SceneStep, Special } from '../../model/scene'

const boxed = (rows: Grid): Grid => rows.map(row => row.replaceAll('.', CLEAR))

/** Somebody sits in the dome and looks out. */
const SAUCER: Grid = mirrored(['.....UUU', '....UUUU', '....U..U', '....U..U', '..VVVVVV', 'VVVVVVVV', 'VVYYVVYY', '..VVVVVV'])
const SAUCER_BLINKS: Grid = mirrored(['.....UUU', '....UUUU', '....U..U', '....U..U', '..VVVVVV', 'VVVVVVVV', 'YYVVYYVV', '..VVVVVV'])
/** The same from nearby, down to the collar. The eyes are holes. */
const ALIEN: Grid = mirrored([
  '......YY........', '......YY........', '.......UU.......', '........UUUUUUUU', '......UUUUUUUUUU', '.....UUUUUUUUUUU', '.....UUUUUUUUUUU', '.....U.....UUUUU',
  '.....U......UUUU', '.....UU......UUU', '......UU.....UUU', '......UUU....UUU', '.......UUUUUUUUU', '.......UUUUUUUUU', '........UUUUUUUU', '........UUUUUUUU',
  '.........UUUUUUU', '..........UUUUUU', '.............UUU', '.............UUU', '.......VVVVVVVVV', '.....VVVVVVVVVVV', '....VVVVVVVVVVVV', '....VVVVVVVVVVVV',
])
/** It has tasted it. */
const alienSour = (): Grid => lay(ALIEN, mirrored(['UUUUUUUUUUU', 'U UUUUUUUUU', 'U   UUUUUUU', 'UUU    UUUU', 'UUUUUUUUUUU']), 5, 7)

const props = () => ({
  ...scenery(),
  saucer: solid(SAUCER),
  saucerBlinks: solid(SAUCER_BLINKS),
  /** Its mouth is full. */
  saucerChews: ['', ...solid(SAUCER).slice(0, 3), '..VVVVVVVVVVVV..', 'VVYYVVYYYYVVYYVV', 'VVVVVVVVVVVVVVVV', '.VVVVVVVVVVVVVV.'],
  saucerTips: ['......UUUU......', '....UUUUUU......', '....U..UUUU.....', '..VVU..U..UU....', 'VVVVVVVU..U.....', 'VYYVVVVVVVVVV...', '..VVVYYVVVVVVVV.', '......VVVVYYVVVV'],
  far: ['..UU..', 'VVVVVV', '.VYYV.'],
  beam: ['..Y.Y...', '.Y.Y.Y..', '..Y.Y.Y.', '.Y.Y.Y..', '..Y.Y.Y.', 'Y.Y.Y.Y.', '.Y.Y.Y.Y', 'Y.Y.Y.Y.', '.Y.Y.Y.Y', 'Y.Y.Y.Y.', '.Y.Y.Y.Y', 'Y.Y.Y.Y.', '.Y.Y.Y.Y', 'Y.Y.Y.Y.', '.Y.Y.Y.Y', 'Y.Y.Y.Y.'],
  ball: ['.RR.', 'RRRR', 'RRRR', '.RR.'],
  bitten: ['.R..', 'RR..', 'RRRR', '.RR.'],
  /** Noodles where the meatball was. */
  gap: boxed(['O.OO', '.O.O', 'O.O.', '.OO.']),
  alien: ALIEN,
  alienSour: alienSour(),
  opens: boxed(['.KKKKKK.', 'KKKKKKKK', 'KKKKKKKK', '.KKKKKK.']),
  shut: boxed(['........', 'KKKKKKKK', '........']),
  chews: boxed(['..KKKK..', '.KK..KK.', '..KKKK..']),
  tongue: ['KKKKKKKK', '..MMMM..', '..MMMM..', '..MMMM..', '...MM...'],
  forkful: boxed(['..RRRR..........', '.RRRRRR.........', 'RRRRRRRRFFFFFFFF', 'RRRRRRRRFFFFFFFF', '.RRRRRR.........', '..RRRR..........']),
  forkLeft: boxed(['..RR............', '.RRRR...........', 'RRRRRR..FFFFFFFF', 'RRRRRRRRFFFFFFFF', '.RRRRRR.........', '..RRRR..........']),
  /** With an S on it, upright and turned over. */
  shaker: boxed(['..FFFF..', '.FFFFFF.', '.WWWWWW.', 'WW....WW', 'WW.WWWWW', 'WW....WW', 'WWWWW.WW', 'WW....WW', 'WWWWWWWW', '.WWWWWW.']),
  shakerPours: boxed(['.....WWW', '...WWWWW', '..WWWWWW', '.WWWWWW.', 'FFWWWW..', 'FFFWW...', '.FFF....', '..F.....']),
  salt: ['W..W....', '...W..W.', '.W...W..', 'W..W...W', '..W..W..', 'W...W..W', '.W.W..W.', '..W..W..'],
  saltMore: ['..W..W..', 'W...W..W', '.W.W..W.', '..W..W..', 'W..W....', '...W..W.', '.W...W..', 'W..W...W'],
  blast: ['W..W..W.W..W..W.', '..W..WW..W..W...', '.W.WW..WW..W..W.', 'W..W.WW..W.W....'],
} satisfies Special['props'])

const at = (name: keyof ReturnType<typeof props>, x: number, y: number, flip?: 'flip'): Placed => framed(name as string, x, y, flip)
const stands = (ms: number, parts: Parts, over: readonly Placed[] = [], x = 0): SceneStep => ({ ...halvesOf(pose(parts)), eyes: 'none', over, ms, x })
const shown = (ms: number, ...over: Placed[]): SceneStep => ({ isGone: true, over, ms })

/** It lies so far to the side that there is room for a beam, and its left meatball is here. */
const ASIDE = 8
const BALL = [ASIDE, 20] as const
const UFO = at('saucer', 2, 0)
const BLINKS = at('saucerBlinks', 2, 0)
const BEAM = at('beam', 6, 8)
const GAP = at('gap', ...BALL)
const LOW = { body: 'lies' } as const
const LOW_TOO = { body: 'squirms' } as const

/** At last, a flying saucer! It takes a meatball, tastes it, and brings it back: it wants salt. */
export const ENCORE: Special = {
  palette: { U: '#7fe07a', V: '#9d86ff', W: '#ffffff', K: '#274a2c' },
  props,
  steps: () => [
    stands(100, { eyes: 'right' }, [at('far', 26, 0)]),
    stands(100, { body: 'sways', eyes: 'left' }, [at('far', 4, 0)]),
    stands(80, { body: 'slumps', eyes: 'right' }, [at('saucerBlinks', 16, 0)]),
    stands(160, { ...LOW, eyes: 'wide', arms: 'out' }, [at('saucer', 8, 0)], 4),
    stands(160, { ...LOW_TOO, eyes: 'huge' }, [BEAM, BLINKS], ASIDE),
    // That is its meatball.
    stands(100, { ...LOW, eyes: 'left', arms: ['out', 'none'] }, [GAP, BEAM, at('ball', ASIDE, 16), UFO], ASIDE),
    stands(100, { ...LOW_TOO, eyes: 'wide', arms: ['reaches', 'none'] }, [GAP, BEAM, at('ball', ASIDE, 12), BLINKS], ASIDE),
    stands(80, { ...LOW, eyes: 'huge', arms: ['stretches', 'none'] }, [GAP, BEAM, at('ball', ASIDE, 8), UFO], ASIDE),
    stands(120, { ...LOW_TOO, eyes: 'huge', arms: ['none', 'up'] }, [GAP, at('saucerChews', 2, 0)], ASIDE),
    shown(160, at('alien', 0, 0), at('opens', 12, 13), at('forkful', 18, 12)),
    shown(100, at('alien', 0, 0), at('chews', 12, 14), at('forkLeft', 22, 16)),
    shown(80, at('alien', 0, 0), at('shut', 12, 14), at('forkLeft', 22, 18)),
    shown(100, at('alien', 0, 0), at('chews', 12, 14), at('forkLeft', 22, 18)),
    shown(200, at('alien', 0, 0), at('shut', 12, 14), at('forkLeft', 22, 18)),
    shown(280, at('alienSour', 0, 0), at('tongue', 12, 14), at('forkLeft', 22, 20)),
    // It may have it back.
    stands(80, { ...LOW, eyes: 'huge', arms: ['none', 'up'] }, [GAP, at('bitten', ASIDE, 8), at('saucerTips', 2, 0)], ASIDE),
    stands(100, { ...LOW_TOO, eyes: 'wide' }, [GAP, at('bitten', ASIDE - 2, 14), UFO], ASIDE),
    stands(200, { ...LOW, eyes: 'left' }, [at('bitten', ...BALL), UFO], ASIDE),
    stands(120, { ...LOW_TOO, eyes: 'left' }, [at('bitten', ...BALL), BEAM, at('shaker', 6, 8), BLINKS], ASIDE),
    stands(100, { ...LOW, eyes: 'wide' }, [at('bitten', ...BALL), at('salt', 2, 16), at('shakerPours', 4, 8), UFO], ASIDE),
    stands(100, { ...LOW_TOO, eyes: 'wide' }, [at('bitten', ...BALL), at('saltMore', 2, 16), at('shakerPours', 4, 7), BLINKS], ASIDE),
    stands(240, { ...LOW, eyes: 'huge', arms: 'out' }, [at('bitten', ...BALL), at('salt', 2, 16), at('shakerPours', 4, 8), UFO], ASIDE),
    // And some on top, as that is bland as well.
    stands(100, { ...LOW_TOO, eyes: 'left' }, [at('shakerPours', 18, 4), at('salt', 16, 12), at('saucerBlinks', 2, 0)], 4),
    stands(120, { body: 'slumps', hat: 'tilts', eyes: 'closed' }, [at('saltMore', 12, 8)]),
    stands(160, { body: 'bristles', hat: 'tiltsBack', eyes: 'closed', isGasping: true, arms: 'out' }, [at('far', 12, 0)]),
    stands(80, { ...LOW, hat: 'gone', eyes: 'closed', arms: 'up' }, [at('blast', 0, 12), at('blast', 16, 10, 'flip'), at('hatTilts', 0, 5), at('saucerTips', 12, 0, 'flip')]),
    stands(80, { ...LOW_TOO, hat: 'gone', eyes: 'closed', arms: 'out' }, [at('blast', 2, 8), at('hat', 0, 1), at('far', 26, 2)]),
    stands(120, { body: 'slumps', hat: 'gone', eyes: 'wide', arms: 'reaches' }, [at('hatTilts', 0, 0), at('shaker', 12, 10)]),
    // Bland? This one?
    stands(160, { body: 'sits', hat: 'tilts', eyes: 'left', arms: ['none', 'holds'] }, [at('shaker', 12, 12)]),
    stands(120, { body: 'sways', hat: 'tiltsBack', eyes: 'right', arms: ['holds', 'none'] }, [at('shaker', 12, 12)]),
    stands(120, { body: 'droops', eyes: 'closed', arms: ['up', 'none'] }, [at('salt', 2, 12), at('shakerPours', 2, 4)]),
    stands(120, { body: 'sits', eyes: 'closed', arms: ['up', 'none'] }, [at('saltMore', 2, 12), at('shakerPours', 2, 3)]),
    { eyes: 'left', ms: 200 },
    { eyes: 'smiling', ms: 200 },
    { ms: 160 },
  ],
}
