import { once } from '../../model/late'
import { CLEAR, lay } from '../../model/scene'
import { LEGS, over, shown, tear, UPSIDE_DOWN } from './special'
import type { Grid } from '../../model/creature'
import type { Placed, SceneStep, Special } from '../../model/scene'

const HEAD = once((): Grid => [...UPSIDE_DOWN].reverse())
const BLANK = once((): Grid => LEGS.map(row => '.'.repeat(row.length)))

const LOOKS = {
  open: ['.EE.....EE.', '.EE.....EE.'],
  left: ['EE.....EE..', 'EE.....EE..'],
  right: ['..EE.....EE', '..EE.....EE'],
  smiling: ['.EE.....EE.', 'E..E...E..E'],
  shut: ['', 'EEEE...EEEE'],
  large: ['EEEE....EEEE', 'E..E....E..E', 'E..E....E..E', 'EEEE....EEEE'],
} satisfies Record<string, Grid>
type Look = keyof typeof LOOKS

const eyes = (look: Look): Grid => lay(BLANK(), LOOKS[look], 8, look === 'large' ? 8 : 9)

/** A hole with the marks of teeth. */
const HOLE: Grid = ['..      ..', '.        .', '          ', '          ', '          ', '          ', '.        .', '..      ..']
/** Where it bites, on the canvas, in this order: an ear, a horn, a leg and an eye, and then the other side. */
const BITES: readonly (readonly (readonly [x: number, y: number])[])[] = [
  [[20, 5]], [[15, 0], [19, -2]], [[17, 12], [20, 13]], [[14, 6], [18, 8]],
  [[3, -2], [5, 0]], [[0, 5], [10, -1]], [[0, 13], [4, 12]], [[3, 7], [6, 7], [9, 10]],
]
/** What is left of its picture after so many bites; the mouth is out for lunch. */
const left = (bites: number, look: Look = 'open', by: readonly number[] = [0, 0, 0, 0, 0]): Grid => {
  const whole = over(LEGS, HEAD(), eyes(look))
  // The beard stays at home until the last bites.
  const faceless = lay(whole, Array<string>(bites < BITES.length - 1 ? 4 : 8).fill(CLEAR.repeat(10)), 9, 12)
  return tear(BITES.slice(0, bites).flat().reduce((grid, [x, y]) => lay(grid, HOLE, x, y), faceless), by)
}
/** The whole picture, the wrong way up. A hoof is off the ceiling, if told. */
const flipped = (look: Look, raised?: 'left' | 'right'): Grid => {
  const legs = raised === undefined ? LEGS : LEGS.map((row, at) => {
    const [from, to] = raised === 'left' ? [0, row.length / 2] : [row.length / 2, row.length]
    return row.slice(0, from) + (LEGS[at + 2] ?? BLANK()[at]!).slice(from, to) + row.slice(to)
  })
  return [...over(legs, HEAD(), eyes(look))].reverse()
}

const props = once(() => ({
  shut: ['....NNNN....', '..OONNNNOO..', '.OO      OO.', '.OO      OO.', '.OOOOOOOOOO.', '..OO    OO..', '...OOOOOO...'],
  chews: ['....NNNN....', '..OONNNNOO..', 'OO        OO', 'O          O', 'O OOOOOOOO O', 'OO        OO', '..OOOOOOOO..'],
  open: ['....NNNN....', '..OONNNNOO..', '.OOO    OOO.', 'OOOO    OOOO', 'O          O', 'O   LLLL   O', 'O   LLLL   O', 'OO  LLLL  OO', '.OOOOOOOOOO.'],
  /** Full to the brim. */
  full: ['......NNNN......', '..OOOONNNNOOOO..', '.OO          OO.', 'OO            OO', 'O   OOOOOOOO   O', 'OO            OO', '.OO          OO.', '..OOOOOOOOOOOO..'],
  crumbs: ['XX....CC', 'XX....CC', '...HH...', '...HH...', 'CC....XX', 'CC....XX'],
  crumbsOver: ['..CC....', '..CC..XX', 'HH....XX', 'HH......', '....CC..', '....CC..'],
  horn: ['..HHHH..', '.HHHHHH.', '.HH..HHH', '.H....HH'].reverse(),
  ear: ['..OO....', '.OPPOO..', 'OOPPPO..'].reverse(),
  leg: ['...OO', '...OO', '..KKKK', '..KKKK', '.KK..KK'].reverse(),
  eye: ['EEEE', 'E..E', 'E..E', 'EEEE'],
  cone: ['.....AA.....', '.....AA.....', '....AAAA....', '            ', '...AAAAAA...', '..AAAAAAAA..', '..AAAAAAAA..', 'AAAAAAAAAAAA'],
} satisfies Special['props']))

type Mouth = 'shut' | 'chews' | 'open'
/** What is left, and the mouth at a place of its own. At home it is at 6, 16, with the beard under it. */
const eats = (bites: number, look: Look, mouth: Mouth, x: number, y: number, ms: number, more: readonly Placed[] = [], by?: readonly number[]): SceneStep =>
  shown(left(bites, look, by), ms, { over: [...more, [mouth, x, y]] })
const alone = (ms: number, ...placed: Placed[]): SceneStep => ({ isGone: true, over: placed, ms })

/** Its mouth goes for a walk and eats the goat, bite by bite, to the last eye. All of it comes up again, the wrong way up, so that it walks on the ceiling. */
export const ENCORE: Special = {
  palette: { A: '#ff8a3c', L: '#d8485f' },
  props,
  steps: () => [
    { ms: 120 },
    eats(0, 'open', 'shut', 6, 16, 80, [], [2, -2, 0, 4, 0]),
    eats(0, 'right', 'shut', 10, 12, 100),
    eats(0, 'right', 'open', 14, 8, 120),
    eats(1, 'right', 'shut', 16, 8, 120, [['crumbs', 18, 16]]),
    eats(1, 'smiling', 'chews', 6, 16, 120),
    eats(1, 'smiling', 'shut', 6, 16, 100),
    eats(1, 'right', 'open', 14, 0, 100),
    eats(2, 'large', 'shut', 14, 0, 100, [['crumbsOver', 18, 10]]),
    eats(2, 'left', 'open', 14, 12, 100, [], [0, -2, 2, 0, 0]),
    eats(3, 'left', 'chews', 14, 16, 100, [['crumbs', 16, 8]]),
    // Surely not that one.
    eats(3, 'large', 'open', 12, 8, 160),
    eats(4, 'large', 'shut', 12, 8, 120, [['crumbsOver', 18, 14]]),
    eats(4, 'right', 'chews', 8, 16, 120),
    eats(5, 'left', 'open', 0, 0, 80, [['crumbs', 10, 2]]),
    eats(6, 'left', 'chews', -2, 8, 80, [['crumbsOver', 10, 2]]),
    eats(7, 'large', 'open', 0, 12, 80, [['crumbs', 12, 14]]),
    eats(7, 'right', 'shut', 10, 12, 200),
    eats(7, 'large', 'open', 4, 8, 100),
    alone(200, ['shut', 6, 12]),
    alone(80, ['chews', 6, 12]),
    alone(120, ['full', 4, 12]),
    alone(80, ['full', 2, 12]),
    alone(80, ['full', 6, 12]),
    alone(80, ['full', 4, 8]),
    // All of it, at once.
    alone(80, ['open', 6, 12], ['horn', 2, 4], ['eye', 16, 6], ['crumbs', 8, 2]),
    alone(80, ['open', 6, 12], ['horn', -2, 0], ['horn', 18, 2, 'flip'], ['ear', 0, 10], ['eye', 20, 10], ['leg', 10, 2], ['crumbsOver', 18, 16]),
    shown(tear(flipped('open'), [4, -4, 2, -2, 4]), 80, { over: [['crumbs', -2, 0], ['crumbsOver', 18, 0]] }),
    shown(flipped('open'), 320),
    shown(flipped('right'), 120),
    shown(flipped('left'), 120),
    // It falls to the ceiling, and goes for a walk there.
    shown(flipped('shut'), 80, { lift: 4 }),
    shown(flipped('smiling', 'left'), 120, { lift: 4, x: -2 }),
    shown(flipped('smiling', 'right'), 120, { lift: 4 }),
    shown(flipped('smiling', 'left'), 120, { lift: 4, x: 2 }),
    // One thing more. That was Tuesday.
    shown(flipped('shut'), 80, { lift: 4, over: [['cone', 6, 4]] }),
    shown(flipped('large'), 200, { lift: 4, over: [['cone', 6, 16]] }),
    shown(tear(flipped('shut'), [-4, 4, -2, 4, -4]), 80, { over: [['cone', 6, 16]] }),
    // It still fits in.
    shown(left(0, 'right'), 120, { lift: 4, over: [['cone', 6, 16], ['open', 6, 12]] }),
    shown(left(0, 'smiling'), 160, { over: [['full', 4, 16]] }),
    shown(left(0, 'shut'), 80, { over: [['chews', 6, 16]] }),
    { ms: 160 },
  ],
}
