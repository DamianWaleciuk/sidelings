import { HURT_MS } from '../../click-rules'
import { EMPTY } from './creature'
import { CELL_HEIGHT, CELL_WIDTH } from './paint'
import { CLEAR } from './scene'
import type { Animation, Creature, Grid, Palette } from './creature'
import type { HalfRows } from './recipe'
import type { SceneStep, Special } from './scene'

/**
 * The shape of the explosion: a high jet that falls to both sides, an even ring, up at once and down as rain,
 * the arms of a spiral, a wide fan of rays, or a pop after which most hangs and drifts up. What falls goes on behind the pet, down to the ground.
 */
export const WAYS = ['fountain', 'ring', 'rain', 'swirl', 'fan', 'float'] as const

/** The explosion of confetti over the head of a pet that was petted. The flash, the scraps and the sparks are made by the builder. */
export type Burst = {
  /** At least `MIN_COLOURS`, as the scraps have all of them in turn. The first is that of the flash, best the brightest. */
  palette: Palette
  /** Its particles, small drawings that take turns. At most `MAX_BIT` dots wide and high, so that they do not hide the scraps, and best in one colour each. */
  bits: readonly [Grid, ...Grid[]]
  way: (typeof WAYS)[number]
  /** How many particles fly, 3 unless told: 6 to 10 where they are the burst itself. The more there are, the fewer scraps. */
  count?: number
  /** The particles are drawn with the nose up, and are turned to where they fly. */
  isSteered?: boolean
}
export const MIN_COLOURS = 4
export const MAX_BIT = 6

/** What an artist draws for clicks; the motion is made here, in `burst.ts` and in `burst-scene.ts`. */
export type Reactions = {
  /** Colours for the grave and the rising that are not there yet: those of the creature and of its special scene are. */
  palette?: Palette
  burst: Burst
  /** The beaten pose, as left halves like `signature`; from the side, `left` holds it all. The crossed eyes and the open mouth are added. */
  hurt: { left?: HalfRows; right?: HalfRows }
  /** At most as wide as the creature and 4 rows lower than its frame. It stands at the foot, in the middle. A blank in it hides what is behind it. */
  grave: Grid
  /** Props of the rising by name. `grave` is there by itself: laid at 0, 0 it is where it stood. */
  props?: Special['props']
  /** How it comes back, in 1.2 to 2.5 seconds: from its grave, with a jump of 4 dots or more, to itself with its eyes open. */
  risen: readonly [SceneStep, ...SceneStep[]]
}

/** The lines around a hurt pet. No creature may use the key. */
export const PAIN: Palette = { '*': '#ff5c5c' }

/** For a creature with no reactions of its own yet. */
export const STARTER: Reactions = {
  palette: { '#': '#8d93a6' },
  burst: {
    palette: { S: '#ffd24a', R: '#ff6b7e', G: '#7bd88f', B: '#5cc8ff' },
    bits: [['.S.', 'SSS', 'S.S'], ['.R.', 'RRR', '.R.']],
    way: 'fountain',
  },
  hurt: {},
  grave: [
    '...######...',
    '.##      ##.',
    '#          #',
    '#    ##    #',
    '#    ##    #',
    '#  ######  #',
    '#    ##    #',
    '#    ##    #',
    '#    ##    #',
    '#          #',
    '#          #',
    '############',
  ],
  risen: [
    { isGone: true, over: [['grave', 0, 0]], ms: 350 },
    { isGone: true, over: [['grave', 2, 0]], ms: 90 },
    { isGone: true, over: [['grave', -2, 0]], ms: 90 },
    { eyes: 'closed', lift: -12, ms: 120 },
    { mouth: 'open', lift: 4, ms: 260 },
    { eyes: 'smiling', ms: 160 },
    { ms: 330 },
  ],
}

/** What the reactions are made of: whole frames of the creature, and the player of its scenes. */
type Poses = {
  smile: Grid
  laugh: Grid
  squat: Grid
  beaten: Grid
  play: (steps: Reactions['risen'], props: Special['props']) => Animation
}

const blankOf = (frame: Grid): Grid => frame.map(row => EMPTY.repeat(row.length))

/** The frame with all in it moved to the right and up; what goes over an edge is cut. */
export function moved(frame: Grid, x: number, lift = 0): Grid {
  const width = frame[0]?.length ?? 0
  const gap = EMPTY.repeat(Math.abs(x))
  const beside = frame.map(row => (x < 0 ? row.slice(-x) + gap : (gap + row).slice(0, width)))
  return [...beside.slice(lift), ...blankOf(frame).slice(0, lift)]
}

/** A pose and how far it is moved, by whole characters. The burst needs it whole: moved, it may have lost a side to the edge. */
export type Move = { pose: Grid; x?: number; lift?: number; ms: number }

/** Laughing, it rocks from side to side, and then hops twice. All in whole ticks of the terminal (`TICK_MS`). */
export function createJoy({ smile, laugh, squat }: Pick<Poses, 'smile' | 'laugh' | 'squat'>): readonly [Move, ...Move[]] {
  const left = { pose: smile, x: -CELL_WIDTH, ms: 120 }
  const right = { pose: smile, x: CELL_WIDTH, ms: 120 }
  const middle = { pose: laugh, ms: 40 }
  const hop = [{ pose: squat, ms: 80 }, { pose: laugh, lift: CELL_HEIGHT, ms: 120 }]
  return [middle, left, middle, right, middle, left, middle, right, ...hop, ...hop, { pose: laugh, ms: 240 }]
}

const createPetted = (joy: readonly Move[]) => joy.map(({ pose, x = 0, lift, ms }) => ({ grid: moved(pose, x, lift), ms })) as unknown as Animation

const RAYS = 20
/** The most and the least dots of a line, and those left free between it and the pet. */
const RAY_LENGTH = 4
const MIN_RAY_LENGTH = 3
const RAY_GAP = 1

/** Draws short lines away from the pet, only in characters that it leaves empty: one character has one colour. `turn` is a part of the way to the next line. */
function addPain(pose: Grid, turn: number): Grid {
  const width = pose[0]?.length ?? 0
  const emptyCell = EMPTY.repeat(CELL_WIDTH)
  const isTaken = (x: number, y: number) => {
    const [left, top] = [x - (x % CELL_WIDTH), y - (y % CELL_HEIGHT)]
    return pose.slice(top, top + CELL_HEIGHT).some(row => !row.startsWith(emptyCell, left))
  }

  const rows = pose.map(row => [...row])
  const middle = { x: (width - 1) / 2, y: (pose.length - 1) / 2 }
  for (let ray = 0; ray < RAYS; ray += 1) {
    const angle = ((ray + turn) / RAYS) * 2 * Math.PI
    const free: { x: number; y: number }[] = []
    for (let far = 0; far < width; far += 1) {
      const [x, y] = [Math.round(middle.x + Math.cos(angle) * far), Math.round(middle.y + Math.sin(angle) * far)]
      if (x < 0 || x >= width || y < 0 || y >= pose.length) break
      // What is inside of the pet is empty too, so a line starts only after the last of it.
      if (isTaken(x, y)) free.length = 0
      else free.push({ x, y })
    }
    const line = free.slice(RAY_GAP, RAY_GAP + RAY_LENGTH)
    if (line.length >= MIN_RAY_LENGTH) for (const { x, y } of line) rows[y]![x] = '*'
  }
  return rows.map(row => row.join(''))
}

/** Quick, as the next fast click starts it again. */
const SHAKES = [0, -1, 1, -1, 1, -1, 1, -1, 1, 0] as const

function createHurt({ beaten }: Poses): Animation {
  // The lines flicker: in one half of the shake they are between those of the other.
  const frames = { '-1': addPain(moved(beaten, -CELL_WIDTH), 0), '0': addPain(beaten, 0), '1': addPain(moved(beaten, CELL_WIDTH), 0.5) }
  return SHAKES.map(side => ({ grid: frames[side], ms: HURT_MS / SHAKES.length })) as unknown as Animation
}

/** Until the pet has risen. No longer, as the panel times its pictures in thousandths of a percent and the fall would be lost. */
const STANDING_MS = 10 * 60_000

/** The grave falls from the top of the frame, faster and faster, and bounces once. It is whole from the first step, the one shown with reduced motion. */
function createGrave(standing: Grid, drop: number): Animation {
  const at = (lift: number) => moved(standing, 0, Math.round(lift))
  return [
    { grid: at(drop), ms: 90 },
    { grid: at(drop * 0.75), ms: 60 },
    { grid: at(drop * 0.35), ms: 50 },
    { grid: at(0), ms: 90 },
    { grid: at(2), ms: 70 },
    { grid: at(0), ms: STANDING_MS },
  ]
}

/** Puts a grave into a frame of its own, at the foot and in the middle, on whole characters. */
function standIn(frame: Grid, grave: Grid): Grid {
  const width = frame[0]?.length ?? 0
  const wide = Math.max(...grave.map(row => row.length))
  const left = Math.floor((width - wide) / 2 / CELL_WIDTH) * CELL_WIDTH
  const drawn = grave.map(row => (EMPTY.repeat(left) + row).padEnd(width, EMPTY))
  return [...blankOf(frame).slice(grave.length), ...drawn]
}

/** All that a creature does when clicked, but for the burst. */
export function createReactions({ grave, props, risen }: Reactions, poses: Poses): Pick<Creature['animations'], 'petted' | 'hurt' | 'grave' | 'risen'> {
  const standing = standIn(poses.smile, grave)
  return {
    petted: createPetted(createJoy(poses)),
    hurt: createHurt(poses),
    grave: createGrave(standing.map(row => row.replaceAll(CLEAR, EMPTY)), standing.length - grave.length),
    risen: poses.play(risen, { ...props, grave: standing }),
  }
}
