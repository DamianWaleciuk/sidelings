import type { Grid } from '../../model/creature'
import { mirrored } from '../../model/scene'
import type { Special } from '../../model/scene'
import { CHARGED, CHARGING, COOLING, CROUCH, FLEX_UP, FUR_ON_END, POWER } from './poses'

/** The whole frame, with the room at the sides and the rows of the hop: half of its width, and its height. */
const [HALF_WIDTH, HEIGHT] = [12, 32]

/**
 * A glow of pale light all round it, as the left half of the frame: a thin edge in the room at its side, broken
 * where it streams upwards, with wisps inside it, flaring out at its feet. It keeps to that room, so that no light
 * gets into its face. `phase` moves the breaks and the wisps up, two dots at a time.
 */
function glow(phase: number): Grid {
  return Array.from({ length: HEIGHT }, (_, row) => {
    const at = row + phase
    const edge = row === 0 || at % 6 === 5 ? '.' : 'G'
    const wisp = row > 1 && at % 8 < 2 ? 'G' : '.'
    const feet = ['G.G.', '.G..', 'G.GG', 'GGGG'][row - (HEIGHT - 4)]
    return (feet ?? edge + wisp).padEnd(HALF_WIDTH, '.')
  })
}

/** Only its lowest rows, as it rises from the ground. */
const rising = (aura: Grid, rows: number): Grid => aura.map((row, at) => (at < aura.length - rows ? '' : row))
const AURA = mirrored(glow(0))
const AURA_HIGH = mirrored(glow(2))

const props = {
  aura: AURA,
  auraHigh: AURA_HIGH,
  aura8: rising(AURA, 8),
  aura8High: rising(AURA_HIGH, 8),
  aura16: rising(AURA, 16),
  aura16High: rising(AURA_HIGH, 16),
  aura24: rising(AURA, 24),
  aura24High: rising(AURA_HIGH, 24),
  /** What is left of the glow, leaving upwards. */
  fading: AURA.map((row, at) => (at < 12 ? row : '')),
  /** The tips of the fur on end, over its head. */
  spikes: mirrored(FUR_ON_END.slice(0, 4)),
  spark: ['.G.', 'GAG', '.G.'],
  /** A flare all round as it shouts, and a ring of light along the ground. */
  flash: mirrored([
    ...Array<string>(HEIGHT - 4).fill('GG'),
    'GGGG........',
    '.....GGGG...',
    'GG.......GGG',
    '....GGG.....',
  ]),
  /** Cracks in the ground where it stands, light coming up through them. */
  crack: mirrored(['..........A.', '.........O..', '....OOOOO...', '..OO.....O..']),
} satisfies Special['props']

const GROWING = [['aura8', 'aura8High', CROUCH], ['aura16', 'aura16High', CHARGING], ['aura24', 'aura24High', CHARGED], ['aura', 'auraHigh', CHARGED]] as const

/** Charges power: crouches, a golden glow grows around it, the fur stands on end and it shouts; then it settles and flexes. */
export const SPECIAL: Special = {
  palette: { Y: '#ffd84a', G: '#fff3a8', A: '#ffab2e' },
  props,
  steps: [
    { left: CROUCH, right: CROUCH, eyes: 'closed', ms: 250 },
    { left: CROUCH, right: CROUCH, eyes: 'closed', behind: [['crack', -2, 28]], ms: 400 },
    ...GROWING.flatMap(([low, high, pose], stage) => {
      const over = stage === 3 ? [['spikes', 0, 0]] as const : []
      return [
        { left: pose, right: pose, eyes: 'closed', behind: [['crack', -2, 28], [low, -2, 0]], over, ms: 120 },
        { left: pose, right: pose, eyes: 'closed', behind: [['crack', -2, 28], [high, -2, 0]], over, ms: 120 },
      ] as const
    }),
    { left: POWER, right: POWER, eyes: 'closed', mouth: 'open', lift: 4, behind: [['crack', -2, 28]], over: [['flash', -2, 0]], ms: 130 },
    ...[0, 1, 2].flatMap(() => [
      { left: POWER, right: POWER, eyes: 'open', behind: [['crack', -2, 28], ['auraHigh', -2, 0]], over: [['spikes', 0, 0]], ms: 100 },
      { left: POWER, right: POWER, eyes: 'open', behind: [['crack', -2, 28], ['aura', -2, 0]], over: [['spikes', 0, 0]], ms: 100 },
    ] as const),
    { left: COOLING, right: COOLING, eyes: 'closed', behind: [['crack', -2, 28], ['fading', -2, 0]], ms: 250 },
    { eyes: 'smiling', behind: [['crack', -2, 28]], over: [['spark', -2, 6], ['spark', 19, 12]], ms: 500 },
    { right: FLEX_UP, eyes: 'smiling', behind: [['crack', -2, 28]], ms: 600 },
  ],
}
