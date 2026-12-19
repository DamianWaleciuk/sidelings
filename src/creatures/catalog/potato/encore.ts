import { SPARK, on } from './special'
import type { Grid } from '../../model/creature'
import type { Placed, SceneStep, Special } from '../../model/scene'

const CASE: Grid = [
  'FFFFFFFFFFFFFFFFFFFFFF', 'FFSSFFFFFFFFFFFFFFFFFF', 'FFSSFF          FFFFFF', 'FFSSFFFFFFFFFFFFFFFFFF', 'FFSSFF          FFFFFF', 'FFFFFFFFFFFFFFFFFFFFFF', 'FFFFFFFFFFFFFFFFFFFFFF', '.FFFFFFFFFFFFFFFFFFFF.', '..HH..............HH..',
]
const HOT_CASE: Grid = [...CASE.slice(0, 2), 'FFSSFFRRRRRRRRRRFFFFFF', 'FFSSFF          FFFFFF', 'FFSSFFRRRRRRRRRRFFFFFF', ...CASE.slice(5)]
/** A thick one, with a part of the face in one row of characters. */
const fry = (face: Grid): Grid => [...Array<string>(4).fill('YYYYYY'), ...face, ...Array<string>(4).fill('YYYYYY')]

const props = () => ({
  toaster: ['.FFFFFFFFFFFFFFFFFFFF.', 'FF                  FF', 'FF                  FF', ...CASE],
  /** With something in it, which stands out of it. */
  full: ['.FFFFFFFFFFFFFFFFFFFF.', 'FFFFFFFFFFFFFFFFFFFFFF', 'FFFFFFFFFFFFFFFFFFFFFF', ...CASE],
  hot: ['.FRRRRRRRRRRRRRRRRRRF.', 'FFRRRRRRRRRRRRRRRRRRFF', 'FFRRRRRRRRRRRRRRRRRRFF', ...HOT_CASE],
  lever: ['RR', 'RR', 'RR'],
  heat1: ['.R.....R.....R..', 'R.....R.....R...', '.R.....R.....R..', '..R.....R.....R.'],
  heat2: ['..R.....R.....R.', '.R.....R.....R..', 'R.....R.....R...', '.R.....R.....R..'],
  smoke: ['..SS....', '.S..S.SS', '.S...S..S', '..SSSS.S', '....SSS.'],
  ding: ['Y......YY......Y', '.YY....YY....YY.', '...Y........Y...', '................', 'YYY..........YYY'],
  eye: fry(['YYEEYY', 'YYEEYY', 'YY  YY', 'YY  YY']),
  blinks: fry(['YY  YY', 'YYEEYY', 'YY  YY', 'YY  YY']),
  mouth: fry(['YY  YY', 'YYMMYY', 'YYMMYY', 'YY  YY']),
  thin: ['YY', 'YY', 'YY', 'YY', 'YY', 'YY', 'YY', 'YY'],
  short: ['YY', 'YY', 'YY', 'YY', 'YY'],
  /** Before the others, clear round it. */
  before: [' '.repeat(14), ' YYYYYYYYYYYY ', ' YYYYYYYYYYYY '],
  lying: ['YYYYYYYY', 'YYYYYYYY'],
  /** Where it was cut. */
  cuts: Array.from({ length: 24 }, (_, y) => (y >= 16 && y < 20 ? '... .... ............... ' : '... ... ... ... ... ... ')),
  gold: Array.from({ length: 24 }, (_, y) => (y >= 16 && y < 20 ? 'YYYYYYYY............YYYY' : 'Y'.repeat(24))),
  spark: SPARK,
} satisfies Special['props'])
type Prop = keyof ReturnType<typeof props>

const at = (name: Prop, x: number, y: number, flip?: 'flip'): Placed => [name, x - 2, y, flip]
const fries = (ms: number, ...over: Placed[]): SceneStep => ({ isGone: true, over, ms })
const GOLD = { lit: [at('gold', 0, 0)] } as const
const [LEVER_UP, LEVER_DOWN] = [at('lever', 22, 14), at('lever', 22, 19)]

/** Jumps into a toaster and comes out as fries, with an eye on one and the mouth on another. They put themselves together again, at the third try, and one is left over. */
export const ENCORE: Special = {
  palette: { H: '#5c6675' },
  props,
  steps: () => [
    { eyes: 'right', ms: 120 },
    on({ skin: 'leansRight' }, { eyes: 'right', over: [at('toaster', 18, 12)], ms: 160 }),
    on({ skin: 'crouches' }, { eyes: 'closed', over: [at('toaster', 18, 12)], ms: 80 }),
    on({ skin: 'stretches', arms: ['up', 'up'] }, { eyes: 'smiling', lift: 8, over: [at('toaster', 8, 12)], ms: 100 }),
    on({ skin: 'crouches' }, { eyes: 'closed', lift: 8, over: [at('full', 0, 12), LEVER_UP], ms: 80 }),
    on({ skin: 'stands', arms: ['hip', 'hip'] }, { eyes: 'smiling', lift: 8, over: [at('full', 0, 12), LEVER_UP], ms: 200 }),
    on({ skin: 'leansLeft', arms: ['half', 'up'] }, { eyes: 'right', lift: 8, over: [at('full', 0, 12), LEVER_UP], ms: 100 }),
    on({ skin: 'leansRight', arms: ['half', 'down'] }, { eyes: 'right', lift: 4, over: [at('full', 0, 12), LEVER_DOWN], ms: 100 }),
    on({ skin: 'stands', arms: ['up', 'up'] }, { eyes: 'none', over: [at('full', 0, 12), LEVER_DOWN], ms: 160 }),
    on({ skin: 'stands', arms: ['half', 'up'] }, { eyes: 'none', over: [at('hot', 0, 12), LEVER_DOWN, at('heat1', 4, 6)], ms: 100 }),
    on({ skin: 'stands', arms: ['up', 'half'] }, { eyes: 'none', over: [at('hot', 1, 12), LEVER_DOWN, at('heat2', 4, 4)], ms: 100 }),
    on({ skin: 'stands', arms: ['half', 'half'] }, { eyes: 'none', over: [at('hot', 0, 12), LEVER_DOWN, at('heat1', 4, 2), at('smoke', 8, 4)], ms: 100 }),
    fries(100, at('hot', 1, 12), LEVER_DOWN, at('smoke', 6, 2)),
    fries(240, at('full', 0, 12), LEVER_DOWN, at('smoke', 10, 0)),
    fries(80, at('eye', 0, 4), at('mouth', 8, 0), at('eye', 16, 4), at('full', 0, 12), at('ding', 4, 0), LEVER_UP),
    fries(80, at('eye', 0, -4), at('thin', 7, 3), at('mouth', 10, -8), at('short', 14, 5), at('eye', 18, 0), at('toaster', 0, 12), LEVER_UP),
    fries(240, at('eye', 0, 4), at('mouth', 8, 4), at('eye', 16, 0), at('full', 0, 12), LEVER_UP),
    fries(120, at('blinks', 0, 4), at('mouth', 8, 4), at('blinks', 16, 4), at('full', 0, 12), LEVER_UP),
    // Not like that.
    fries(80, at('mouth', 0, 4), at('eye', 8, 4), at('toaster', 12, 12), at('eye', 16, 0)),
    fries(240, at('mouth', 0, 12), at('eye', 8, 12), at('eye', 16, 12), at('before', 5, 21)),
    fries(80, at('mouth', 4, 0), at('eye', 2, 12), at('eye', 16, 12), at('before', 5, 21)),
    fries(200, at('eye', 0, 12), at('eye', 8, 12), at('mouth', 16, 12), at('before', 5, 21)),
    fries(80, at('eye', 0, 12), at('eye', 12, 0), at('mouth', 14, 12), at('before', 5, 21)),
    fries(160, at('eye', 0, 12), at('mouth', 8, 12), at('eye', 16, 12), at('before', 5, 21)),
    fries(80, at('blinks', 2, 12), at('mouth', 8, 12), at('blinks', 14, 12), at('before', 5, 21)),
    on({ skin: 'crouches' }, { ...GOLD, eyes: 'closed', over: [at('cuts', 0, 0)], ms: 100 }),
    on({ skin: 'swells' }, { ...GOLD, eyes: 'closed', over: [at('cuts', 1, 0)], ms: 100 }),
    on({ skin: 'stretches' }, { ...GOLD, eyes: 'open', ms: 80 }),
    on({ skin: 'leansLeft' }, { eyes: 'closed', ms: 80 }),
    on({ skin: 'stands', arms: ['hip', 'hip'] }, { eyes: 'smiling', over: [at('spark', 0, 4)], ms: 240 }),
    // One is left over.
    on({ skin: 'leansRight', arms: ['down', 'down'] }, { eyes: 'left', over: [at('lying', 0, 22)], ms: 200 }),
    on({ skin: 'stands', arms: ['up', 'down'] }, { eyes: 'left', over: [at('thin', 0, 1)], ms: 120 }),
    on({ skin: 'stands', arms: ['down', 'down'] }, { eyes: 'smiling', lift: 4, over: [at('thin', 12, 16)], ms: 120 }),
    on({ skin: 'stretches', arms: ['down', 'down'] }, { eyes: 'closed', lift: 4, over: [at('short', 12, 16)], ms: 100 }),
    on({ skin: 'crouches' }, { eyes: 'closed', ms: 100 }),
    on({ skin: 'swells' }, { eyes: 'smiling', ms: 120 }),
    on({}, { eyes: 'wink', ms: 160 }),
    { ms: 120 },
  ],
}
