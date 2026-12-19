import { EMPTY } from '../../model/creature'
import { once } from '../../model/late'
import type { Grid } from '../../model/creature'
import { CELL_HEIGHT, CELL_WIDTH } from '../../model/paint'
import { mirrored } from '../../model/scene'
import type { Placed, Special } from '../../model/scene'
import { CHARGED, CHARGING, COOLING, CROUCH, FLEX_UP, FUR_ON_END, POWER } from './poses'

/** The whole frame, with the room at the sides and the rows of the hop: half of its width, and its height. */
const [HALF_WIDTH, HEIGHT] = [12, 32]

/**
 * A glow of pale light all round it, as the left half of the frame: a thin edge in the room at its side, broken
 * where it streams upwards, with wisps inside it. It keeps to that room, so that no light
 * gets into its face. `phase` moves the breaks and the wisps up, two dots at a time.
 */
function glow(phase: number): Grid {
  return Array.from({ length: HEIGHT }, (_, row) => {
    const at = row + phase
    const edge = row === 0 || at % 6 === 5 ? '.' : 'G'
    const wisp = row > 1 && at % 8 < 2 ? 'G' : '.'
    return (edge + wisp).padEnd(HALF_WIDTH, '.')
  })
}

type Point = readonly [x: number, y: number]

/**
 * A current that jumps from point to point of the whole frame: its own dots, and all of each character it runs
 * through, which lights up what Wolfit has there, as one character has one colour. Keep it off the eyes, and out
 * from between the legs, where light reads as something else.
 */
function current(...ways: readonly (readonly Point[])[]): { bolt: Grid; shine: Grid } {
  const dots = new Set<string>()
  const cells = new Set<string>()
  const cellOf = (x: number, y: number) => `${Math.floor(x / CELL_WIDTH)},${Math.floor(y / CELL_HEIGHT)}`
  for (const way of ways) {
    way.slice(1).forEach(([toX, toY], index) => {
      const [fromX, fromY] = way[index]!
      const length = Math.max(Math.abs(toX - fromX), Math.abs(toY - fromY))
      for (let at = 0; at <= length; at += 1) {
        const [x, y] = [Math.round(fromX + ((toX - fromX) * at) / length), Math.round(fromY + ((toY - fromY) * at) / length)]
        dots.add(`${x},${y}`)
        cells.add(cellOf(x, y))
      }
    })
  }
  const draw = (has: (x: number, y: number) => boolean): Grid =>
    Array.from({ length: HEIGHT }, (_, y) => Array.from({ length: HALF_WIDTH * 2 }, (_, x) => (has(x, y) ? 'Z' : EMPTY)).join(''))
  return { bolt: draw((x, y) => dots.has(`${x},${y}`)), shine: draw((x, y) => cells.has(cellOf(x, y))) }
}

/** Over the ears, the chest, the legs and along the sides; turned round they seem to jump. */
const CURRENTS = once(() => ({
  head: current([[2, 2], [6, 7], [9, 5], [13, 10], [16, 6], [20, 9]]),
  chest: current([[1, 18], [6, 17], [7, 21], [13, 23], [15, 21], [16, 18], [19, 17], [20, 22], [23, 21]]),
  legs: current([[4, 24], [7, 26], [3, 29], [7, 31]], [[19, 24], [16, 26], [21, 28], [17, 31]]),
  sides: current([[2, 8], [0, 11], [3, 15], [0, 19], [3, 24]], [[21, 10], [23, 14], [20, 18], [23, 23], [21, 27]]),
} as const))
type Current = keyof ReturnType<typeof CURRENTS>

/** Those currents in a step, on Wolfit and beside it. */
const electric = (names: readonly Current[], isTurned = false): { lit: Placed[]; over: Placed[] } => {
  const at = (part: 'bolt' | 'shine') => names.map((name): Placed => (isTurned ? [`${name}-${part}`, -2, 0, 'flip'] : [`${name}-${part}`, -2, 0]))
  return { lit: at('shine'), over: at('bolt') }
}

/** Only its lowest rows, as it rises from the ground. */
const rising = (aura: Grid, rows: number): Grid => aura.map((row, at) => (at < aura.length - rows ? '' : row))
const AURA = mirrored(glow(0))
const AURA_HIGH = mirrored(glow(2))

const props = once(() => ({
  aura: AURA,
  auraHigh: AURA_HIGH,
  ...Object.fromEntries(Object.entries(CURRENTS()).flatMap(([name, { bolt, shine }]) => [[`${name}-bolt`, bolt], [`${name}-shine`, shine]])),
  aura24: rising(AURA, 24),
  aura24High: rising(AURA_HIGH, 24),
  /** What is left of the glow, leaving upwards. */
  fading: AURA.map((row, at) => (at < 12 ? row : '')),
  /** The tips of the fur on end, over its head. */
  spikes: mirrored(FUR_ON_END.slice(0, 4)),
  spark: ['.G.', 'GAG', '.G.'],
  /** A flare on both sides as it shouts. */
  flash: mirrored(Array<string>(HEIGHT).fill('GG'.padEnd(HALF_WIDTH, '.'))),
} satisfies Special['props']))

/** The currents there are by then, jumping to the other side from step to step. */
const ELECTRIFIED = [
  { pose: CROUCH, currents: ['head'], times: 1 },
  { pose: CROUCH, currents: ['head', 'chest'], times: 1 },
  { pose: CROUCH, currents: ['chest', 'legs'], times: 1 },
  { pose: CHARGING, currents: ['head', 'chest', 'legs', 'sides'], times: 3 },
] as const
const GROWING = [['aura24', 'aura24High'], ['aura', 'auraHigh']] as const

/** Charges power: crouches, currents run over it from the ears to the shoes, then it turns golden in a glow and shouts; it settles and flexes. */
export const SPECIAL: Special = {
  palette: { Y: '#ffd84a', G: '#fff3a8', A: '#ffab2e', Z: '#a6f1ff' },
  props,
  steps: () => [
    { left: CROUCH, right: CROUCH, eyes: 'closed', ms: 240 },
    ...ELECTRIFIED.flatMap(({ pose, currents, times }) =>
      Array.from({ length: times }, () => [
        { left: pose, right: pose, eyes: 'closed', ...electric(currents), ms: 120 },
        { left: pose, right: pose, eyes: 'closed', ...electric(currents, true), ms: 120 },
      ] as const).flat(),
    ),
    ...GROWING.flatMap(([low, high], stage) => {
      const spikes: Placed[] = stage === 1 ? [['spikes', 0, 0]] : []
      const [one, other] = [electric(['head', 'chest']), electric(['chest', 'legs'], true)]
      return [
        { left: CHARGED, right: CHARGED, eyes: 'closed', behind: [[low, -2, 0]], lit: one.lit, over: [...spikes, ...one.over], ms: 120 },
        { left: CHARGED, right: CHARGED, eyes: 'closed', behind: [[high, -2, 0]], lit: other.lit, over: [...spikes, ...other.over], ms: 120 },
      ] as const
    }),
    { left: POWER, right: POWER, eyes: 'closed', mouth: 'open', lift: 4, over: [['flash', -2, 0]], ms: 160 },
    ...[0, 1, 2].flatMap(() => [
      { left: POWER, right: POWER, eyes: 'open', behind: [['auraHigh', -2, 0]], over: [['spikes', 0, 0]], ms: 120 },
      { left: POWER, right: POWER, eyes: 'open', behind: [['aura', -2, 0]], over: [['spikes', 0, 0]], ms: 120 },
    ] as const),
    { left: COOLING, right: COOLING, eyes: 'closed', behind: [['fading', -2, 0]], ms: 240 },
    { eyes: 'smiling', over: [['spark', -2, 6], ['spark', 19, 12]], ms: 480 },
    { right: FLEX_UP, eyes: 'smiling', ms: 600 },
  ],
}
