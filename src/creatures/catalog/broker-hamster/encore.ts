import { both } from '../../model/scene'
import { COIN } from './reactions'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** A leg out to the side, to warm up and to run. */
const LEG_OUT: HalfRows = { 11: 'O...CC....', 12: 'O.......GG', 13: 'O..OOO...G', 14: '.OO..OO.GG', 15: '......OO.G' }
const LEG_IN: HalfRows = { 12: '..O.....GG', 13: '...O.....G', 14: '...O.OO.GG', 15: '..OOOOO..G' }
/** The wind of the wheel: ears back, the cheeks blown out. */
const WIND: HalfRows = { 0: '......OOOO', 1: 'OOOOOOO...', 2: 'O...O.....', 3: '.OOOO.....', 6: '.O........', 7: 'O.CC......', 8: 'O.CCCC...N', 9: 'O.CCCCC...', 10: 'O.CCCC....' }
/** All fours out, as it comes nearer. */
const SPREAD: HalfRows = { 8: 'OOO.CC.....N', 9: 'O..OCCC.....', 10: 'OOOOCCC.....', 11: '...O.CC.....', 12: '....O.....GG', 13: 'OOOO.......G', 14: 'O...OO....GG', 15: 'OOOO.OOOOO.G' }
/** Flat against the glass of the screen. */
const SPLAT: HalfRows = {
  0: '......OOOO', 1: '.OOOOO....', 2: 'O...O.....', 3: 'O..O......', 4: '.OO.......', 5: '.O........', 6: 'O.........', 7: 'O.CCC.....',
  8: 'O.O.OCCCC..N', 9: 'OOOOOCCCC...', 10: '.OOO.CCCC...', 11: '..O..CCC....', 12: '..O.......GG', 13: 'O.O.O......G', 14: 'OOOOO.....GG', 15: '.OOOOOOOOOOO',
}
export const EAR_FLAT: HalfRows = { 1: '.....OO...', 2: 'OOOOO.....', 3: '.OOO......' }

/** A ring as high as the frame, and what is in it by how far from the middle it is. */
const round = (isInside: (away: number, x: number, y: number) => boolean): Grid =>
  Array.from({ length: 20 }, (_, y) =>
    Array.from({ length: 20 }, (_, x) => {
      const away = Math.hypot(x - 9.5, y - 9.5)
      return (away > 8.2 && away < 10) || isInside(away, x, y) ? 'K' : '.'
    }).join(''),
  )
const SIXTH = Math.PI / 3
/** The wheel from the side, its six spokes turned by so many quarters of the way to the next. */
const wheel = (turn: number): Grid =>
  round((away, x, y) => {
    const angle = (Math.atan2(y - 9.5, x - 9.5) + Math.PI + (turn * SIXTH) / 4) % SIXTH
    return away < 8 && Math.min(angle, SIXTH - angle) * away < 0.6
  })
/** The wheel from inside: its rims, and the rungs that come towards it. */
const rungs = (shift: number): Grid =>
  Array.from({ length: 20 }, (_, y) => {
    const isRung = (y + shift) % 8 < 2
    return y >= 16 && isRung ? 'K'.repeat(24) : isRung ? `KKKK${'.'.repeat(16)}KKKK` : `KK${'.'.repeat(20)}KK`
  })

const WEB: Grid = [
  'S......S........S......S', '.S.....S.......S.....SS.', '..SS....S......S...SS...', '....S...S.....S..SS.....', '.....SS..S....S.S.......', '.......S.S...S.S........', '........SS..SSS.........', 'SS.......SSSS......SSSSS',
  '..SSSSSSSSSSSSSSSSS.....', '.........SSS............', '.......SS...S...........', '.....SS......SS.........',
]
const props = () => ({
  coin: COIN,
  ...Object.fromEntries([0, 1, 2, 3].flatMap(turn => [[`wheel${turn}`, wheel(turn)], [`rungs${turn}`, rungs(turn * 2)]])),
  /** Too fast to see a spoke. */
  blur: round((away, x, y) => away > 6 && away < 7 && (x + y) % 3 > 0),
  stands: ['  OO      ', '  OOOOO   ', ' OOOO OO  ', ' OOOCCOON ', ' OOOOCC   ', '  OOOOOGG ', '  OO  OO  ', '  OO  OO  '],
  runs: ['  OO      ', ' OOOOOO   ', ' OOOO OO  ', 'GGOOCCOON ', 'GGOOOCC   ', ' OOOOOOO  ', 'OO     OO ', 'O       O '],
  runsOn: [' OO       ', ' OOOOOO   ', ' OOOO OO  ', ' GOOCCOON ', 'GGOOOCC   ', '  OOOOOO  ', '    OOO   ', '   OO OO  '],
  flies: ['OO....OOOO', '.OO..OCCOO', '..OOOOCCOO', '..OOOOCCOO', 'GGGGOOOONN', 'GGOOOOOONN', 'GG.OOOOO..', 'OO...OO...'],
  streak: ['Y..Y', '....', '.KK.', 'K...'],
  /** The glass, from the edges to where it was hit. */
  cracks: WEB.slice(0, 4),
  cracksWide: WEB.slice(0, 7),
  web: WEB,
  few: ['......YY....YY..........', '.YY..YYYY..YYYY...YY....', 'YYYY.YYYY.YY.YYY.YYYY.YY', 'YYYYYY.YYYYYYY.YYYYYYYYY'],
  heap: ['......YY........YY......', '.YY..YYYY..YY..YYYY..YY.', 'YYYY.YYYY.YYYY.YYYY.YYYY', 'YYYYYY.YYYYY.YYYY.YYYYYY', 'Y.YYYYYY.YYYYYY.YYYY.YYY', 'YYYY.YYYYYY.YYYYYYY.YYYY', 'YYYYYYY.YYYYYYY.YYYYYY.Y', 'YYYYYYYYYYYYYYYYYYYYYYYY'],
} satisfies Special['props'])

/** The wheel and all of it, from further away. */
const far = (turned: string, hamster: Placed, coins: readonly Placed[], ms: number): SceneStep => ({ isGone: true, behind: [[turned, -2, 0]], over: [hamster, ...coins], ms })
/** One leg and the other, so fast, and with the coins at these places. */
const runs = (at: number, look: Omit<SceneStep, 'ms'>, coins: readonly (readonly [number, number])[] = []): SceneStep => {
  const isLeft = at % 2 === 0
  const [near, off] = [{ ...look.left, ...(isLeft ? LEG_OUT : LEG_IN) }, { ...look.right, ...(isLeft ? LEG_IN : LEG_OUT) }]
  return { ...look, left: near, right: off, lift: 4, behind: [[`rungs${3 - (at % 4)}`, -2, 0]], over: coins.map(([x, y]): Placed => ['coin', x, y]), ms: 100 }
}

/** Runs in its wheel, and it pays. So it runs faster, until the wheel lets go of it. Its legs have not been told. */
export const ENCORE: Special = {
  props,
  steps: () => [
    { left: LEG_OUT, x: 2, eyes: 'closed', ms: 160 },
    { right: LEG_OUT, x: -2, eyes: 'closed', ms: 160 },
    far('wheel0', ['stands', 4, 9], [], 200),
    far('wheel1', ['runs', 4, 9], [], 120),
    far('wheel2', ['runsOn', 4, 9], [], 120),
    far('wheel3', ['runs', 4, 9], [['coin', 16, 0]], 100),
    far('wheel0', ['runsOn', 4, 9], [['coin', 18, 8], ['coin', 14, 0]], 100),
    runs(0, { eyes: 'left' }, [[18, 0]]),
    runs(1, { eyes: 'right' }, [[18, 8], [-2, 0]]),
    runs(2, { eyes: 'smiling' }, [[18, 16], [-2, 8], [8, 16]]),
    runs(3, { eyes: 'smiling', left: EAR_FLAT, right: EAR_FLAT }, [[-2, 16], [18, 4], [4, 16]]),
    // Faster!
    runs(4, { eyes: 'smiling', mouth: 'open', ...both(WIND) }, [[-2, 4], [18, 12], [12, 16]]),
    runs(5, { eyes: 'smiling', mouth: 'open', ...both({ ...WIND, ...EAR_FLAT }) }, [[-2, 12], [18, 0], [2, 16], [14, 16]]),
    runs(6, { mouth: 'open', ...both(WIND) }, [[-2, 0], [18, 8], [6, 16], [-2, 16]]),
    runs(7, { mouth: 'open', ...both({ ...WIND, ...EAR_FLAT }) }, [[18, 4], [-2, 8], [10, 16], [18, 16]]),
    far('blur', ['runs', 4, 9], [['coin', 18, 0], ['coin', 14, 12], ['few', -2, 16]], 80),
    far('blur', ['runsOn', 4, 9], [['coin', 16, 4], ['coin', -2, 0], ['few', -2, 16, 'flip']], 80),
    far('blur', ['runs', 4, 7], [['coin', 18, 8], ['coin', 12, 0], ['few', -2, 16]], 80),
    far('wheel1', ['flies', 8, 4], [['few', -2, 16]], 120),
    far('wheel2', ['flies', 12, 0], [['streak', 8, 8], ['few', -2, 16]], 80),
    { left: { ...SPREAD, ...EAR_FLAT }, right: SPREAD, eyes: 'open', mouth: 'open', lift: 4, over: [['coin', -2, 0]], ms: 120 },
    { ...both(SPLAT), eyes: 'crossed', behind: [['cracks', -2, 0]], ms: 280 },
    { ...both({ ...SPLAT, ...EAR_FLAT }), eyes: 'crossed', lift: -4, behind: [['cracksWide', -2, 0]], ms: 200 },
    { ...both({ ...SPLAT, ...EAR_FLAT }), eyes: 'crossed', lift: -8, behind: [['web', -2, 0]], ms: 160 },
    { isGone: true, over: [['heap', -2, 12], ['coin', 2, 4], ['coin', 14, 2]], ms: 160 },
    { left: EAR_FLAT, eyes: 'left', lift: -4, over: [['coin', 8, 4], ['heap', -2, 12]], ms: 200 },
    // They go on running.
    ...[0, 1, 2, 3].map((at): SceneStep => ({ ...runs(at, { eyes: at < 2 ? 'open' : 'boredLeft' }), behind: [], over: [['few', -2, 16]], ms: 120 })),
    { left: LEG_OUT, right: LEG_IN, eyes: 'boredRight', over: [['coin', 14, 16]], ms: 200 },
    { left: { ...LEG_IN, ...EAR_FLAT }, eyes: 'smiling', over: [['coin', 16, 16]], ms: 200 },
    { right: EAR_FLAT, eyes: 'smiling', ms: 120 },
    { ms: 160 },
  ],
}
