import { EMPTY } from '../../model/creature'
import { CLEAR, both, mirrored } from '../../model/scene'
import { EARS_DOWN, EAR_FLICK, HALF, TAILS_UP } from './poses'
import type { HalfRows } from '../../model/recipe'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** Without its tails, which stand behind it as candles: nothing of them is seen through its head. */
const bare = (rows: HalfRows): HalfRows => Object.fromEntries(HALF.map((half, at) => {
  const row = rows[at] ?? half
  return [at, at < 8 ? row.slice(0, 10) + row.slice(10).replaceAll('R', EMPTY) : EMPTY.repeat(4) + row.slice(4).replace(/[^.].*/, inside => inside.replaceAll(EMPTY, CLEAR))]
}))
/** Its brows drawn down to its nose. */
const FROWN: HalfRows = { 9: '....O.........', 10: '....OKKK......', 11: '....O.KKKK....' }

const props = () => ({
  tail: ['WW', 'WW', 'WW', 'WW', 'AA', 'AA', 'AA', 'AA'],
  sideTail: ['WW', 'WW', 'WW', 'WW', ...Array<string>(16).fill('RR')],
  ninth: ['.WW.', 'WWWW', 'WWWW', 'WWWW', 'RRRR', 'RRRR', 'RRRR', 'RRRR', '.RR.', '.RR.', '.RR.', '.RR.'],
  lit: ['.Y', 'YY', 'YY', '..'],
  litLow: ['..', '..', 'YY', '..'],
  flame: ['..Y.', 'YYYY', 'YYYY', '.YY.'],
  flameLow: ['....', '....', '.YY.', '.YY.'],
  spark: ['Y..Y', '.YY.', '.YY.', 'Y..Y'],
  smoke: ['.S..', '..S.', '.SS.', '.S..'],
  smokeHigh: ['..S.', '.S..', '....', '.S..'],
  wisp: ['S.', '.S', 'S.', '.S'],
  /** All its teeth, under its nose. */
  snarl: mirrored(['     N', '      ', '  WWWW', ' WWWWW', ' W WW ', '      ', ' W WW ', ' WWWWW']),
  snarlWide: mirrored(['      N', '  WWWWW', ' WWWWWW', ' WW WW ', '  W  W ', '       ', ' WW WW ', ' WWWWWW']),
} satisfies Special['props'])

/** Where the tips of eight of its tails are, in the order they are lit: from the outside in, left and right by turns. The ninth is in the middle. */
const TIPS = [[-2, 16], [28, 16], [0, 8], [26, 8], [4, 4], [22, 4], [8, 4], [18, 4]] as const
/** Its tails up, some of them lit. They rise by as much as `down` gets less. */
const tails = (down = 0): Placed[] => [...TIPS.map(([x, y], at): Placed => [at < 4 ? 'sideTail' : 'tail', x, y + down]), ['ninth', 12, 4 + down]]
const lit = (count: number, flip: boolean, flame = 'lit', down = 0): Placed[] => TIPS.slice(0, count).map(([x, y]): Placed => (flip ? [flame, x, y - 4 + down, 'flip'] : [flame, x, y - 4 + down]))

const candles = (step: Partial<SceneStep>, ...flames: Placed[]): SceneStep => ({ ...both(bare({})), lift: -4, behind: tails(), over: flames, ms: 100, ...step })

/** Up on its feet, shaking, its brows down and all its teeth bare. */
const growls = (at: number, step: Partial<SceneStep>): SceneStep => {
  const x = at % 2 ? 2 : -2
  return { ...both(bare(at % 2 ? { ...EARS_DOWN, ...FROWN } : FROWN)), eyes: 'open', x, over: [at % 2 ? ['snarlWide', (step.x ?? x) + 7, 20] : ['snarl', (step.x ?? x) + 8, 20]], ms: 120, ...step }
}

/** Lights its nine tails like candles. The ninth goes out, and does not dare to again once it has been growled at. */
export const ENCORE: Special = {
  palette: { S: '#8f8a9c' },
  props,
  steps: () => [
    { ...both(TAILS_UP), eyes: 'boredLeft', ms: 160 },
    { ...both(bare({})), eyes: 'closed', lift: -4, behind: tails(8), ms: 100 },
    candles({ eyes: 'boredRight', ms: 160 }),
    ...TIPS.map((_, at) => candles({ ...both(bare(at % 4 < 2 ? {} : EAR_FLICK)), eyes: at % 2 ? 'right' : 'left', x: at % 2 ? 2 : -2 }, ...lit(at + 1, at % 2 === 0))),
    candles({ ...both(bare(EAR_FLICK)), eyes: 'smiling' }, ...lit(8, false), ['spark', 12, 0]),
    candles({ eyes: 'smiling', ms: 240 }, ...lit(8, true), ['flame', 12, 0]),
    candles({ eyes: 'boredLeft', ms: 160 }, ...lit(8, false), ['flame', 12, 0, 'flip']),
    candles({ eyes: 'open' }, ...lit(8, true), ['flameLow', 12, 0]),
    candles({ ...both(bare(EAR_FLICK)), ms: 200 }, ...lit(8, false), ['smoke', 12, 0]),
    candles({ ...both(bare(EARS_DOWN)), eyes: 'boredRight', ms: 160 }, ...lit(8, true), ['smokeHigh', 12, 0]),
    candles({ ...both(bare({ ...EARS_DOWN, ...FROWN })), eyes: 'closed', x: -2 }, ...lit(8, false), ['spark', 12, 0]),
    candles({ ...both(bare(FROWN)), eyes: 'open', ms: 160 }, ...lit(8, true), ['flameLow', 12, 0]),
    candles({ ...both(bare(FROWN)), eyes: 'open', ms: 160 }, ...lit(8, false), ['smoke', 12, 0, 'flip']),
    // It growls, and all of them are gone behind its back.
    growls(0, { behind: tails(4) }),
    ...[1, 2, 3, 4].map(at => growls(at, { ms: 80 })),
    growls(5, { x: 0, ms: 200 }),
    candles({ ...both(bare(FROWN)), eyes: 'boredLeft', behind: tails(8), ms: 160 }, ['spark', 12, 8]),
    candles({ eyes: 'boredRight', behind: tails(4) }, ...lit(8, false, 'litLow', 4), ['flameLow', 12, 4]),
    candles({ eyes: 'boredRight', ms: 160 }, ...lit(8, true), ['flame', 12, 0]),
    candles({ ...both(bare(EAR_FLICK)), eyes: 'smiling', ms: 200 }, ...lit(8, false), ['flame', 12, 0, 'flip']),
    candles({ ...both(bare(EARS_DOWN)), eyes: 'closed', mouth: 'open' }, ...lit(8, false, 'wisp'), ['flame', 12, 0]),
    candles({ eyes: 'boredLeft', ms: 200 }, ...lit(8, true, 'wisp'), ['flame', 12, 0, 'flip']),
    { ...both(TAILS_UP), eyes: 'boredRight', over: [['smoke', 12, 0]], ms: 160 },
    { eyes: 'closed', ms: 100 },
    { ms: 120 },
  ],
}
