import { once } from '../../model/late'
import { CLEAR, lay, mirrored, solid } from '../../model/scene'
import { at as framed, chest, claim, halvesOf, SITTING, thick, whole } from './special'
import type { Grid } from '../../model/creature'
import type { Placed, SceneStep, Special, Steps } from '../../model/scene'

const boxed = (rows: Grid): Grid => rows.map(row => row.replaceAll('.', CLEAR))
const EMPTY_FRAME: Grid = Array<string>(24).fill('.'.repeat(32))

const PRINTS = ['..KKKKKKKKKKKK', '..KK..KKKK..KK', '..KK..KKKK..KK', '..KKKKKKKKKKKK']
/** From row 8 to the ground, with its own tongue for a ribbon. */
const PAPER = once((): Grid => whole([
  'KKKKKKKKKKKKKKRR', 'KKKKKKKKKKKKKKRR', 'KKKKKKKKKKKKKKRR', '..............RR',
  ...[...PRINTS, ...PRINTS.map(row => row.replace('KK..KKKK..KK', 'KKKK..KK..KK')), ...PRINTS].map(row => `${row}RR`),
]))
const BOW: Grid = mirrored(['..RRR...', '.RRRRRR.', 'RRR..RRR', 'RR....RR', 'RRR.RRRR', '.RRRRRRR', '...RRRRR', '..RRR.RR'])
/** Torn off as far as that. */
const RAGGED: Grid = ['KK....KK..........KK......KKKK..', 'KKK..KKKK........KKKK....KKKKK..', 'KKKKKKKKKKK.....KKKKKK..KKKKKKKK', '.KKKKKKKKKKK...KKKKKKKKKKKKKKKKK']

type Look = 'open' | 'left' | 'right' | 'wide' | 'shut' | 'sore'
const PEEPS: Record<Look, Grid> = {
  open: ['', '.EE.', '.EE.', ''],
  left: ['', 'EE..', 'EE..', ''],
  right: ['', '..EE', '..EE', ''],
  wide: ['EEEE', 'E..E', 'E..E', 'EEEE'],
  shut: ['', '', 'EEEE', ''],
  sore: ['EE..', '..EE', '..EE', 'EE..'],
}
/** Holes in the paper, for its eyes. */
const peeping = (grid: Grid, look: Look): Grid => {
  const hole = PEEPS[look].map(row => row.padEnd(4, '.').replaceAll('.', CLEAR))
  const other = look === 'sore' ? hole.map(row => [...row].reverse().join('')) : hole
  return [[8, hole], [20, other]].reduce<Grid>((under, [x, eye]) => cut(under, eye as Grid, x as number, 12), grid)
}
/** Lays a thing with all of its characters, the blank ones as well. */
function cut(under: Grid, over: Grid, x: number, y: number): Grid {
  return under.map((row, at) => (over[at - y] === undefined ? row : row.slice(0, x) + over[at - y]!.replaceAll(CLEAR, '.') + row.slice(x + over[at - y]!.length)))
}
const gift = (look?: Look): Grid => {
  const box = lay(EMPTY_FRAME, PAPER(), 0, 8)
  return look === undefined ? box : peeping(box, look)
}
const tied = (look?: Look): Grid => lay(gift(look), BOW, 8, 0)

/** The small one: 16 dots wide, and the same from the hinges to the teeth. */
const SMALL_LID: Grid = mirrored(['..GGOOOO', 'GGG.....', 'O.......', 'O.......', 'O.......', 'O.......', 'O.......', 'OOOO..OO'])
const SMALL_BOX: Grid = mirrored(['OOOOOOOO', 'O.......', 'GG......', 'GGGOOOOO'])
const SMALL_TEETH: Grid = mirrored(['.WW.WW.W', '.WW.WW.W', '........', 'W..WW..W'])
const SMALL_EYES: Record<'open' | 'right' | 'wide' | 'shut' | 'smiling', Grid> = {
  open: ['', '.EE....EE', '.EE....EE'],
  right: ['', '...EE....EE', '...EE....EE'],
  wide: ['.EE....EE', '.EE....EE', '.EE....EE'],
  shut: ['', '', '.EE....EE'],
  smiling: ['', '.EE....EE.', 'E..E..E..E'],
}
/** 16 dots high with its mouth open, 12 with it shut. */
function small(look: keyof typeof SMALL_EYES, isOpen = true): Grid {
  const lid = lay(SMALL_LID, SMALL_EYES[look], 3, 4)
  const whole = isOpen ? [...lid, ...SMALL_TEETH, ...SMALL_BOX] : [...Array<string>(4).fill('.'.repeat(16)), ...lid, ...SMALL_BOX]
  return solid(whole)
}

/** A hand in a blue glove that comes from the left. */
const HAND: Grid = ['..........', 'WWLLLLLL..', 'WWLLLLLLLL', 'WWLLLLLLLL', 'WWLLLLLL..', 'WWLLLLLLL.', 'WW..LLL...', '....LL....']
const GRIPS: Grid = ['....LLLL..', 'WWLLLLLLL.', 'WWLLLLL...', 'WWLLLLLLL.', 'WWLLLLL...', 'WWLLLLLLL.', 'WWLLLLL...', '..LLLL....']

const THINGS = once(() => ({
  hand: boxed(HAND),
  grips: boxed(GRIPS),
  bare: ['..........', '..PPPPP.PP', 'PPPPPPPPP.', 'PPPPPPP.PP', 'PPPPPPPPP.', '..PPPP..PP', '...PPP....', '..........'],
  glove: ['..LL....', '..LL.LL.', 'LLLL.LL.', 'LLLLLLLL', '.LLLLLLL', '.LLLLLL.', '..WWWWW.', '..WWWWW.'],
  thumb: ['LLLL', 'LLLL', '.LLL', '.LL.'],
  scraps: ['KK......', 'KKKK..KK', '..KK.KKK', '......K.'],
  scrapsMore: ['....KKK.', '.KK..KKK', 'KKKK....', '.KK.....'],
  glint: ['..Y..', 'Y.Y.Y', '.YYY.', 'Y.Y.Y', '..Y..'],
  /** Something in there goes round and round. */
  rattle: ['Y...', '.YY.', '...Y', '.YY.', 'Y...'],
  ouch: ['Y...Y..Y', '.Y..Y.Y.', '........', 'YY....YY'],
  smallRight: small('right'),
  smallWide: small('wide'),
  smallShut: small('shut', false),
  smallSmiles: small('smiling', false),
  smallBites: small('shut'),
  /** The box of the large one, with the small one in it. */
  brim: solid(chest({ gap: 8 }).slice(16)),
} satisfies Special['props']))

const at = (name: keyof ReturnType<typeof THINGS>, x: number, y: number, flip?: 'flip'): Placed => framed(name, x, y, flip)
/** What of a pose is over the rows of the recipe, as a prop for each step. */
const tops: Record<string, Grid> = {}
function step(grid: Grid, ms: number, over: readonly Placed[] = [], x = 0): SceneStep {
  const top = grid.slice(0, 4)
  const name = `top ${top.join()}`
  tops[name] = top
  return { ...halvesOf(grid), eyes: 'none', over: [framed(name, x), ...over], ms, x }
}
/** From closer by: the lid of the large one is out of sight. */
const inside = (ms: number, ...over: Placed[]): SceneStep => ({ isGone: true, over: [...over, at('brim', 0, 16)], ms })
const hands = (x: number, y: number, name: 'hand' | 'grips' = 'hand'): Placed[] => [at(name, x, y), at(name, 22 - x, y, 'flip')]

const steps = once((): Steps => {
  const wrapped = (rows: number, eyes: 'left' | 'closed' | 'right') => claim(chest({ gap: 4, teeth: 'short', eyes }), PAPER().slice(-rows), 0, 24 - rows)
  const tongue = (...path: Parameters<typeof thick>[0]) => claim(gift('left'), thick(path))
  const pulled = (look: Look, y: number) => lay(gift(look), solid(lay(thick([[0, y], [14, 4]]), thick([[28, y], [14, 4]]), 0, 0)), 0, 0)
  const torn = (from: number, lock: number) => lay(claim(chest({ lock }), PAPER().slice(from - 8), 0, from), RAGGED, 0, from - 4)
  const hatch = (gap: 4 | 8, rows: number, look: 'open' | 'right', eyes?: 'wide' | 'left') => cut(chest({ gap, eyes }), small(look).slice(0, rows), 8, 16 - rows)
  return [
    { eyes: 'left', ms: 120 },
    step(wrapped(4, 'left'), 120),
    step(wrapped(8, 'closed'), 80),
    step(wrapped(12, 'right'), 120),
    step(tongue([14, 6], [14, 3], [16, 1]), 80),
    step(tongue([14, 6], [14, 0], [9, 0], [8, 4]), 80),
    step(tied(), 200, [at('glint', 26, 0)]),
    step(tied('left'), 160),
    step(tied('right'), 120, hands(-4, 12)),
    // Guess what it is.
    step(tied(), 120, hands(-2, 12, 'grips')),
    step(tied('shut'), 80, [...hands(-4, 12, 'grips').slice(0, 1), at('grips', 22, 12, 'flip'), at('rattle', 26, 1)], -2),
    step(tied('wide'), 80, [at('grips', 0, 12), at('grips', 26, 12, 'flip'), at('rattle', 2, 1, 'flip')], 2),
    step(tied('shut'), 80, [at('grips', -4, 12), at('grips', 22, 12, 'flip'), at('rattle', 26, 1)], -2),
    step(tied('wide'), 160, hands(-2, 0)),
    // A ribbon does not mind that. A tongue does.
    step(pulled('sore', 3), 120, hands(-4, 0, 'grips')),
    step(pulled('sore', 0), 200, [...hands(-6, 0, 'grips'), at('ouch', 12, 0)]),
    step(torn(16, 2), 100, [at('scraps', 2, 2), at('scrapsMore', 22, 0), ...hands(-4, 8)]),
    step(torn(20, -2), 100, [at('scrapsMore', 0, 4), at('scraps', 20, 4), ...hands(-6, 12)]),
    step(chest({ lock: 0 }), 160, [at('scraps', 0, 20), ...hands(-2, 8, 'grips')]),
    step(hatch(4, 4, 'open'), 120, hands(-4, 8, 'grips')),
    step(hatch(8, 8, 'open'), 200, hands(-6, 4, 'grips')),
    step(hatch(8, 8, 'right', 'left'), 120, hands(-6, 4)),
    step(hatch(8, 8, 'open', 'wide'), 200),
    inside(120, at('smallRight', 8, 4), at('hand', 24, 0, 'flip')),
    // How sweet.
    inside(120, at('smallSmiles', 8, 4), at('hand', 20, 2, 'flip')),
    inside(120, at('smallSmiles', 8, 4), at('hand', 18, 0, 'flip')),
    inside(80, at('smallWide', 6, 4), at('hand', 20, 8, 'flip')),
    inside(120, at('hand', 20, 8, 'flip'), at('smallBites', 8, 4), at('ouch', 24, 0)),
    inside(80, at('hand', 22, 8, 'flip'), at('smallBites', 10, 4)),
    inside(80, at('hand', 18, 8, 'flip'), at('smallBites', 6, 4)),
    inside(160, at('bare', 24, 0, 'flip'), at('glove', 20, 8), at('smallRight', 6, 4)),
    inside(80, at('thumb', 22, 12), at('smallShut', 8, 4)),
    step(hatch(8, 8, 'open', 'wide'), 120),
    step(chest({ gap: 4, teeth: 'shut', eyes: 'closed' }), 80),
    step(chest({ gap: 8, box: 'toothed', teeth: 'long', eyes: 'left', tongue: 'half' }), 120, [at('thumb', 20, 12)]),
    step(chest({ ...SITTING, tongue: 'half', eyes: 'closed' }), 100),
    { eyes: 'smiling', ms: 200 },
    { ms: 160 },
  ]
})

/** Wraps itself up as a present, and its own tongue is the ribbon. Somebody unwraps it, and a smaller one is in it. That one takes the glove. */
export const ENCORE: Special = {
  palette: { K: '#3fb8b0' },
  props: once(() => {
    // The steps first: they ask for the tops.
    steps()
    return { ...THINGS(), ...tops }
  }),
  steps,
}
