import { createBurstScene } from './burst-scene'
import { EMPTY } from './creature'
import { GAITS } from './gait'
import { createIdler } from './idle'
import { ready } from './late'
import { slownessOf } from './nature'
import { CELL_HEIGHT, SIDE_ROOM } from './paint'
import { createJoy, createReactions, MAX_BIT, MIN_COLOURS, PAIN } from './reactions'
import type { Animation, Creature, CreaturePalette, Grid, Menu, Palette, Rarity, Step } from './creature'
import type { GaitName } from './gait'
import type { Late, Ready } from './late'
import type { Reactions } from './reactions'
import type { Lines } from './lines'
import type { Nature } from './nature'
import type { Mood } from '../../../types'
import type { Abouts } from './about'
import type { Personality } from './personality'
import { lay, layProps, light } from './scene'
import type { Placed, Props, Special, Steps } from './scene'

/** Rows to replace in a drawing, by row number. */
export type HalfRows = Readonly<Record<number, string>>

/** Where the eyes look or how they are shut. `bored` ones are half shut, `crossed` ones an X each, a `wink` shuts the left one only, and `none` are not to be seen, as behind a visor. */
export type Gaze = 'open' | 'closed' | 'smiling' | 'left' | 'right' | 'boredLeft' | 'boredRight' | 'crossed' | 'wink' | 'none'

/**
 * A pose of a creature's own: what changes on each side, both as LEFT halves. From the side, `left` holds it all.
 * A row may be up to `SIDE_ROOM` dots longer than the half: those first dots go into the blank room on its side, for a paw held out.
 */
export type OwnPose = { left?: HalfRows; right?: HalfRows; eyes?: Gaze; ms: number }

/**
 * All an artist supplies. Drawings are LEFT HALVES, mirrored by the builder,
 * and leave out the eyes: every expression is drawn from where the eyes are.
 * A creature seen from the side has a `faceWidth`, and its drawings are whole.
 * A part that takes work to make is given as a function, see `Late`: all creatures are loaded at once, and only one is drawn.
 */
export type Recipe = {
  id: string
  /** Its name, character, hobby and dishes, in every language. */
  about: Abouts
  /** How it talks, like no other creature. */
  personality: Personality
  /** The form of its speech for the model, in one or two English sentences, at most 200 characters. */
  manner?: string
  /** Colours of the drawing's keys. `O` (outline) also colours the bubble; `E` (eyes), `T` (tear), `M` (mouth) and `B` (blanket) have defaults. */
  palette: CreaturePalette
  /** Its main colour, for frames, its name and bars, where that is not the outline's. */
  accent?: string
  /** The left half, sitting. Its number of rows is a multiple of 4. */
  half: Grid
  /** Only for a creature seen from the side, facing left: the columns from the left that its face takes, an even number. The eyes and the mouth are mirrored in them alone. */
  faceWidth?: number
  /** Only from the side: one eye shows, which is not mirrored. The mouth still is. */
  hasOneEye?: boolean
  /** The open eye is a dash, as half shut; it is round only while it looks about. */
  hasEyeLine?: boolean
  /** Top left dot of the left eye, which is 2 by 2 dots. */
  eye: { x: number; y: number }
  /** The row right under the nose. The mouth takes three rows from here, best all in one character row. */
  mouthRow: number
  /** How it gets about. */
  gait: GaitName
  /** Rows that change where a front paw is up, for the gait `walk`: one side at a time. */
  step?: HalfRows
  /** Its own foods, from a bite to a feast; no other creature may have the same drawing. */
  menu: Menu
  /** Its own 30 lines, in every language. */
  lines: Lines
  /** One emoji of what it eats, for the button that feeds it. */
  foodIcon: string
  /** Stars: 1 is common, 5 the rarest. */
  rarity: Rarity
  /** Who it is: its stats and tastes. */
  nature: Nature
  /** What only this creature does when idle, such as washing an ear. */
  signature: Late<readonly [OwnPose, OwnPose, ...OwnPose[]]>
  /** Its one big scene, such as breathing fire, which it plays now and then. */
  special: Special
  /** Its second big scene, in the same form: the two take turns. Where it has none, the first is played in its place. */
  encore?: Special
  /** What it does when clicked: its burst of joy, its beaten pose, its grave and how it rises. */
  reactions: Reactions
  /** The row left out to breathe out, and repeated to stretch, best in the belly. */
  squashRow: number
  /** Rows that change when sad, on both sides. */
  sad?: Late<HalfRows>
  /** Rows that change when an ear, a horn or a leaf twitches, on the left side only. */
  twitch?: Late<HalfRows>
}

/** A recipe with all its parts made. */
type Drawing = Ready<Omit<Recipe, 'special' | 'encore' | 'reactions'>> & { special: Ready<Special>; encore?: Ready<Special>; reactions: Ready<Reactions> }

const FACE: Palette = { E: 'text', T: '#5cc8ff', M: '#f08fa9', B: '#6f8fdc', ...PAIN }
/** Dots the pet rises when it hops: one whole character row, so colours stay in their cells. */
const HOP = CELL_HEIGHT

/** Rows of the blanket: whole character rows, so that its colour stays off the face. */
const BLANKET_ROWS = CELL_HEIGHT * 2

/** How many orders of its idle acts a creature has, and how many acts each is long: all of them, twice. */
const IDLES = 5
const IDLE_LENGTH = 8

type Dot = readonly [x: number, y: number]

const reverse = (row: string) => [...row].reverse().join('')
const edit = (half: Grid, rows: HalfRows = {}): Grid => half.map((row, y) => rows[y] ?? row)
const join = (left: Grid, right: Grid): Grid => left.map((row, y) => row + reverse(right[y] ?? ''))

function stamp(grid: Grid, dots: readonly Dot[], key: string): Grid {
  // Only the rows it touches, as a creature has hundreds of frames and they are built at once.
  const rows = [...grid]
  for (const [x, y] of dots) {
    const row = rows[y]
    if (row !== undefined && x >= 0 && x < row.length) rows[y] = row.slice(0, x) + key + row.slice(x + 1)
  }
  return rows
}

/** A blanket as wide as the pet: a rounded top, a folded hem and dots. */
function createBlanket(width: number): Grid {
  const filled = 'B'.repeat(width - 2)
  const side = `B${EMPTY.repeat(width - 2)}B`
  const dots = `B${'..B.'.repeat(width).slice(0, width - 2)}B`
  return [`.${filled}.`, side, `B${filled}B`, side, dots, side, side, `.${filled}.`]
}

/** How wide the creature itself is. */
const innerOf = ({ half, faceWidth }: Recipe) => (half[0]?.length ?? 0) * (faceWidth === undefined ? 2 : 1)
/** How large every frame is: the creature with room on both sides, and the rows for the hop. */
const sizeOf = (recipe: Recipe) => ({ width: innerOf(recipe) + 2 * SIDE_ROOM, height: recipe.half.length + HOP })

const coloursOf = ({ palette, special, encore, reactions }: Recipe): CreaturePalette => ({ ...FACE, ...palette, ...special.palette, ...encore?.palette, ...reactions.palette })

/** Refuses what no drawing shows at once: a colour that is taken, a prop that is not there, a burst that is no confetti, or a grave that does not fit. */
function refuseMistakes(recipe: Drawing): void {
  const { id, half, palette, special, encore, reactions } = recipe
  const refuseTaken = (added: Palette = {}, what: string, used: Palette) => {
    const taken = Object.keys(added).find(key => key in FACE || key in used)
    if (taken !== undefined) throw new Error(`${id}: the colour ${taken} of its ${what} is taken`)
  }
  // It may change the colours of its face, but pain looks the same on all.
  const pain = Object.keys(PAIN).find(key => key in palette)
  if (pain !== undefined) throw new Error(`${id}: the colour ${pain} is for pain`)
  refuseTaken(special.palette, 'special scene', palette)
  refuseTaken(encore?.palette, 'second scene', { ...palette, ...special.palette })
  refuseTaken(reactions.palette, 'reactions', { ...palette, ...special.palette, ...encore?.palette })

  const refuseMissing = (steps: Steps, names: readonly string[]) => {
    const missing = steps.flatMap(({ behind = [], lit = [], over = [] }) => [...behind, ...lit, ...over]).find(([name]) => !names.includes(name))
    if (missing !== undefined) throw new Error(`${id}: there is no prop "${missing[0]}"`)
  }
  refuseMissing(special.steps, Object.keys(special.props))
  if (encore !== undefined) refuseMissing(encore.steps, Object.keys(encore.props))
  refuseMissing(reactions.risen, ['grave', ...Object.keys(reactions.props ?? {})])

  const { palette: confetti, bits } = reactions.burst
  if (Object.keys(confetti).length < MIN_COLOURS) throw new Error(`${id}: its burst has fewer than ${MIN_COLOURS} colours`)
  if (bits.some(bit => bit.length > MAX_BIT || bit.some(row => row.length > MAX_BIT))) throw new Error(`${id}: a particle of its burst is larger than ${MAX_BIT} x ${MAX_BIT} dots`)
  const unknown = bits.flatMap(bit => [...bit.join('')]).find(key => key !== EMPTY && !(key in confetti))
  if (unknown !== undefined) throw new Error(`${id}: its burst has no colour ${unknown}`)

  const [width, height] = [innerOf(recipe), sizeOf(recipe).height]
  const { grave } = reactions
  // A pose of its own or of a scene may reach into the room at the sides, but no further.
  const reach = (half[0]?.length ?? 0) + SIDE_ROOM
  const ownRows = [...recipe.signature, ...special.steps, ...(encore?.steps ?? []), ...reactions.risen].flatMap(({ left = {}, right = {} }) => [...Object.values(left), ...Object.values(right)])
  if (ownRows.some(row => row.length > reach)) throw new Error(`${id}: a row of its own act or a scene is longer than ${reach} dots`)
  // Without the rows for the hop, it would have no room to drop from.
  if (grave.length > height - HOP || grave.some(row => row.length > width)) throw new Error(`${id}: its grave is larger than ${width} x ${height - HOP} dots`)
}

/** What takes time to build. */
type Frames = Pick<Creature, 'animations' | 'acts' | 'idles' | 'stride' | 'burst'>

/** The frames last asked for. Those of one creature only, so that choosing another frees them. */
let kept: { recipe: Recipe; frames: Frames } | undefined

function framesOf(recipe: Recipe): Frames {
  if (kept?.recipe !== recipe) kept = { recipe, frames: drawFrames(recipe) }
  return kept.frames
}

/**
 * A creature from its recipe. Its frames are built, and what is late in the recipe is made and checked, when the
 * first of them is asked for, so only the creature that is out is drawn in full: the host gives `Pet.tsx` 1000 ms
 * to load, with the whole catalog. They are kept until those of another are asked for, so code that shows several
 * creatures in turn must hold on to what it read. Spreading a creature asks for its frames too.
 */
export function createCreature(recipe: Recipe): Creature {
  const { id, about, personality, manner, menu, lines, foodIcon, rarity, nature, palette } = recipe
  let still: Grid | undefined
  return {
    id, about, personality, manner, ...sizeOf(recipe), menu, lines, foodIcon, rarity, nature,
    palette: coloursOf(recipe),
    accent: recipe.accent ?? palette.O,
    get still() { return (still ??= createPoser(recipe).sit) },
    get animations() { return framesOf(recipe).animations },
    get acts() { return framesOf(recipe).acts },
    get idles() { return framesOf(recipe).idles },
    get stride() { return framesOf(recipe).stride },
    get burst() { return framesOf(recipe).burst },
  }
}

/** The means to put a creature into a pose, and the first one: it sits with its eyes open. */
function createPoser(recipe: Recipe) {
  const { half, faceWidth, hasOneEye = false, hasEyeLine = false, eye, mouthRow } = recipe
  const { width, height } = sizeOf(recipe)
  const inner = innerOf(recipe)
  const isFromSide = faceWidth !== undefined
  const face = faceWidth ?? inner
  const blank = EMPTY.repeat(width)
  const room = EMPTY.repeat(SIDE_ROOM)
  /** The creature in the middle of a frame as wide as all of them. */
  const widen = (body: Grid): Grid => body.map(row => room + row + room)

  const mirror = ([x, y]: Dot): Dot => [face - 1 - x, y]
  const both = (dots: readonly Dot[]) => [...dots, ...dots.map(mirror)]
  const eyed = (dots: readonly Dot[]) => (hasOneEye ? [...dots] : both(dots))
  const square = (x: number, y: number): Dot[] => [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]]

  const { x, y } = eye
  // In one row of characters with nothing else in it, or the outline near it takes half of it.
  const crossRow = Math.min(y, Math.floor(y / CELL_HEIGHT) * CELL_HEIGHT + CELL_HEIGHT - 3)
  const socket = eyed([0, 1, 2].flatMap((row): Dot[] => [[x - 1, crossRow + row], [x, crossRow + row], [x + 1, crossRow + row]]))
  const round = eyed(square(x, y))
  const dash: Dot[] = [[x - 1, y], [x, y], [x + 1, y]]
  const lids = eyed(dash)
  const eyes: Record<Gaze, readonly Dot[]> = {
    open: hasEyeLine ? lids : round,
    closed: eyed([[x - 1, y + 1], [x, y + 1], [x + 1, y + 1]]),
    smiling: eyed([[x, y], [x + 1, y], [x - 1, y + 1], [x + 2, y + 1]]),
    wink: hasOneEye ? [[x - 1, y + 1], [x, y + 1], [x + 1, y + 1]] : [[x - 1, y + 1], [x, y + 1], [x + 1, y + 1], ...(hasEyeLine ? dash : square(x, y)).map(mirror)],
    left: round.map(([ex, ey]): Dot => [ex - 1, ey]),
    right: round.map(([ex, ey]): Dot => [ex + 1, ey]),
    boredLeft: hasOneEye ? [...lids, [x - 1, y + 1], [x, y + 1]] : [...lids, [x - 1, y + 1], [x, y + 1], [face - 2 - x, y + 1], [face - 1 - x, y + 1]],
    boredRight: hasOneEye ? [...lids, [x, y + 1], [x + 1, y + 1]] : [...lids, [x, y + 1], [x + 1, y + 1], [face - 1 - x, y + 1], [face - x, y + 1]],
    none: [],
    crossed: eyed([[x - 1, crossRow], [x + 1, crossRow], [x, crossRow + 1], [x - 1, crossRow + 2], [x + 1, crossRow + 2]]),
  }
  // Open, the mouth is a ring closed at the top by the nose.
  const middle = face / 2 - 1
  const mouths = {
    open: both([[middle - 1, mouthRow], [middle - 1, mouthRow + 1], [middle, mouthRow + 2]]),
    flat: both([[middle, mouthRow + 1], [middle - 1, mouthRow + 1]]),
    sad: both([[middle, mouthRow + 1], [middle - 1, mouthRow + 2]]),
    smile: both([[middle - 1, mouthRow + 1], [middle, mouthRow + 2]]),
  }

  const compose = (left: Grid, right: Grid) => (isFromSide ? left : join(left, right))
  const sitting = compose(half, half)
  const look = (body: Grid, gaze: Gaze) => stamp(gaze === 'crossed' ? stamp(body, socket, EMPTY) : body, eyes[gaze], 'E')
  const place = (body: Grid, lift = 0): Grid => [
    ...Array<string>(height - body.length - lift).fill(blank),
    ...widen(body),
    ...Array<string>(lift).fill(blank),
  ]
  return { isFromSide, width, inner, height, blank, widen, mouths, compose, sitting, look, place, sit: place(look(sitting, 'open')) }
}

/** Builds every frame and animation of a creature. */
function drawFrames(late: Recipe): Frames {
  const recipe: Drawing = { ...ready(late), special: ready(late.special), encore: late.encore && ready(late.encore), reactions: ready(late.reactions) }
  refuseMistakes(recipe)
  const { half, eye: { x, y }, gait, step, nature, signature, special, encore, reactions, squashRow, sad, twitch } = recipe
  const { isFromSide, inner, height, blank, widen, mouths, compose, sitting, look, place, sit } = createPoser(recipe)

  const twitching = compose(edit(half, twitch), half)

  // A pose of its own or of a scene, whose rows may reach into the room at the sides.
  const halfWidth = half[0]?.length ?? 0
  const within = (rows: HalfRows): HalfRows => Object.fromEntries(Object.entries(rows).map(([at, row]) => [at, row.slice(-halfWidth)]))
  const outside = (rows: HalfRows, at: number) => (rows[at] ?? '').slice(0, -halfWidth)
  const top = height - half.length
  const reachOut = (left: HalfRows, right: HalfRows, gaze: Gaze): Grid =>
    place(look(compose(edit(half, within(left)), edit(half, within(right))), gaze)).map((row, at) => {
      const [out, back] = [outside(left, at - top), reverse(outside(right, at - top))]
      return row.slice(0, SIDE_ROOM - out.length) + out + row.slice(SIDE_ROOM, row.length - SIDE_ROOM) + back + row.slice(row.length - SIDE_ROOM + back.length)
    })
  const drooping = compose(edit(half, sad), edit(half, sad))
  const speak = (gaze: Gaze, mouth: keyof typeof mouths) => stamp(look(sitting, gaze), mouths[mouth], 'M')

  const squash = (body: Grid) => body.filter((_, row) => row !== squashRow)
  // Taller by the row of characters left for the hop, so colours stay in their cells.
  const stretch = (body: Grid, by = HOP) => body.flatMap((row, at) => (at === squashRow ? Array<string>(by + 1).fill(row) : [row]))

  // The tear starts in the character row under the eye: one character has one colour.
  const tearRow = Math.ceil((y + 2) / CELL_HEIGHT) * CELL_HEIGHT
  const tear = (row: number) => stamp(look(drooping, 'open'), [[x, row], [x + 1, row]], 'T')

  const breathe = place(squash(look(sitting, 'open')))
  const blink = place(look(sitting, 'closed'))
  const perk = place(look(twitching, 'open'))
  const lookLeft = place(look(sitting, 'left'))
  const lookRight = place(look(sitting, 'right'))
  const smile = look(sitting, 'smiling')
  const asleep = look(twitching, 'closed')

  // In bed the pet sits a character row higher, with the blanket over all below its face.
  const tucked = widen(asleep.slice(0, height - BLANKET_ROWS))
  const blanket = widen(createBlanket(inner))
  const bed: Animation = [
    { grid: [...tucked, ...blanket], ms: 1800 },
    { grid: [blank, ...tucked.slice(0, -1), ...blanket], ms: 1400 },
  ]

  const acts: Creature['acts'] = {
    breathe: [
      { grid: sit, ms: 600 },
      { grid: breathe, ms: 700 },
      { grid: sit, ms: 1400 },
      { grid: blink, ms: 160 },
      { grid: sit, ms: 900 },
      { grid: breathe, ms: 700 },
    ],
    look: [
      { grid: lookLeft, ms: 900 },
      { grid: blink, ms: 160 },
      { grid: lookRight, ms: 1100 },
      { grid: sit, ms: 500 },
      { grid: perk, ms: 220 },
      { grid: sit, ms: 160 },
      { grid: perk, ms: 220 },
    ],
    stretch: [
      { grid: place(squash(look(sitting, 'closed'))), ms: 400 },
      { grid: blink, ms: 80 },
      { grid: place(stretch(look(sitting, 'closed'), HOP / 2)), ms: 100 },
      { grid: place(stretch(look(sitting, 'closed'))), ms: 1000 },
      { grid: place(stretch(look(sitting, 'closed'), HOP / 2)), ms: 80 },
      { grid: place(squash(look(sitting, 'closed'))), ms: 220 },
      { grid: place(smile), ms: 500 },
    ],
    signature: signature.map(({ left = {}, right = {}, eyes: gaze = 'open', ms }) => ({ grid: reachOut(left, right, gaze), ms })) as [Step, ...Step[]],
  }

  const ground = Array<string>(height).fill(blank)
  const play = (steps: Steps, props: Props) => steps.map(({ left = {}, right = {}, eyes: gaze = 'open', mouth, isGone, x: aside = 0, lift = 0, behind, lit, over, ms }): Step => {
    const body = compose(edit(half, within(left)), edit(half, within(right)))
    const eyed = look(body, gaze)
    const stamped = mouth === undefined ? eyed : stamp(eyed, mouths[mouth], 'M')
    // With the room on its sides, where a paw held out reaches; `.` lets through what is behind.
    const posed = stamped.map((row, at) => outside(left, at).padStart(SIDE_ROOM, EMPTY) + row + reverse(outside(right, at)).padEnd(SIDE_ROOM, EMPTY))
    // Props are laid at dots of the frame without the room on its sides.
    const shifted = (placed: readonly Placed[] = []) => placed.map(([name, at, top, flip]): Placed => [name, at + SIDE_ROOM, top, flip])
    const back = layProps(ground, props, shifted(behind))
    const placed = isGone ? back : lay(back, posed, aside, HOP - lift)
    const shone = lit === undefined ? placed : light(placed, layProps(ground, props, shifted(lit)))
    return { grid: layProps(shone, props, shifted(over)), ms }
  }) as [Step, ...Step[]]
  const scene = play(special.steps, special.props)
  // The very same animation where there is no second scene: that tells which creatures have one.
  const second = encore === undefined ? scene : play(encore.steps, encore.props)

  const idles = Array.from({ length: IDLES }, (_, seed): Animation => {
    const next = createIdler({ acts, nature }, seed)
    return Array.from({ length: IDLE_LENGTH }, () => next()).flat() as [Step, ...Step[]]
  })

  const strideTo = (gaze: 'left' | 'right'): Animation => {
    const body = look(sitting, gaze)
    const stepping = edit(half, step)
    const [first, ...rest] = GAITS[gait]({
      sit: place(body),
      squashed: place(squash(body)),
      lifted: place(body, HOP),
      leftUp: place(look(compose(stepping, half), gaze)),
      rightUp: place(look(compose(half, stepping), gaze)),
    })
    const slow = <T extends Step>(pose: T): T => ({ ...pose, ms: Math.round(pose.ms * slownessOf(nature)) })
    return [slow(first), ...rest.map(slow)]
  }
  // From the side it turns round to go right, or it would go backwards.
  const turn = <T extends Step>(pose: T): T => ({ ...pose, grid: pose.grid.map(reverse) })
  const strideLeft = strideTo('left')
  const [firstLeft, ...restLeft] = strideLeft
  const strideRight: Animation = isFromSide ? [turn(firstLeft), ...restLeft.map(turn)] : strideTo('right')

  const bored = place(speak('closed', 'flat'))
  const chew = place(speak('smiling', 'open'))
  const swallow = place(speak('smiling', 'flat'))

  // At work it types, one paw after the other, or nods where it has none to lift.
  const typing = (gaze: Gaze): Step[] => {
    const stepping = edit(half, step)
    const strokes = step === undefined ? [squash(look(sitting, gaze))] : [look(compose(stepping, half), gaze), look(compose(half, stepping), gaze)]
    return strokes.flatMap(stroke => [{ grid: place(stroke), ms: 150 }, { grid: place(look(sitting, gaze)), ms: 130 }])
  }
  const working: Step[] = [
    ...typing('left'), ...typing('left'),
    { grid: lookLeft, ms: 400 },
    ...typing('right'), ...typing('right'),
    { grid: blink, ms: 160 },
    { grid: lookRight, ms: 500 },
    { grid: perk, ms: 220 },
    { grid: sit, ms: 300 },
  ]

  const bite: Animation = [
    { grid: chew, ms: 180 },
    { grid: place(squash(speak('smiling', 'open'))), ms: 90 },
    { grid: swallow, ms: 150 },
  ]

  let burst: Creature['burst'] | undefined
  const joyful = { smile: place(smile), laugh: chew, squat: place(squash(speak('smiling', 'open'))) }
  const { hurt } = reactions
  const dazed = look(compose(edit(half, hurt.left), edit(half, hurt.right)), 'crossed')
  const animations: Record<Mood, Animation> = {
    special: scene,
    encore: second,
    idle: idles[0] ?? acts.breathe,
    // Nobody is looking, or nothing happens: -_-
    bored: [
      { grid: bored, ms: 2600 },
      { grid: place(speak('boredLeft', 'flat')), ms: 1300 },
      { grid: bored, ms: 1500 },
      { grid: place(speak('boredRight', 'flat')), ms: 1300 },
      { grid: bored, ms: 1700 },
      // A yawn: it draws in air, and lets it go.
      { grid: bored, ms: 300 },
      { grid: place(speak('closed', 'open')), ms: 250 },
      { grid: place(stretch(speak('closed', 'open'), HOP / 2)), ms: 900 },
      { grid: place(speak('closed', 'open')), ms: 250 },
      { grid: bored, ms: 400 },
    ],
    // It looks away from what it does not like.
    grumpy: [
      { grid: place(speak('boredLeft', 'flat')), ms: 1200 },
      { grid: bored, ms: 500 },
      { grid: place(speak('boredRight', 'flat')), ms: 900 },
      { grid: bored, ms: 500 },
    ],
    // Three bites with the whole body, and a gulp.
    eat: [
      ...bite, ...bite, ...bite,
      { grid: place(stretch(smile, HOP / 2)), ms: 160 },
      { grid: place(squash(smile)), ms: 260 },
      { grid: place(smile), ms: 300 },
    ],
    work: working as [Step, ...Step[]],
    // It squats, shoots up, hangs in the air and lands softly.
    happy: [
      { grid: place(smile), ms: 200 },
      { grid: place(squash(smile)), ms: 120 },
      { grid: place(stretch(smile)), ms: 80 },
      { grid: place(smile, HOP), ms: 220 },
      { grid: place(stretch(smile, HOP / 2)), ms: 60 },
      { grid: place(squash(smile)), ms: 140 },
    ],
    sad: [
      { grid: place(look(drooping, 'open')), ms: 700 },
      { grid: place(tear(tearRow)), ms: 400 },
      { grid: place(tear(tearRow + 2)), ms: 400 },
    ],
    sleep: [
      { grid: place(asleep), ms: 1800 },
      { grid: place(squash(asleep)), ms: 1400 },
    ],
    bedtime: [
      { grid: sit, ms: 500 },
      { grid: blink, ms: 400 },
      { grid: sit, ms: 300 },
      { grid: place(asleep), ms: 1200 },
    ],
    lightsOut: bed,
    bed,
    ...createReactions(reactions, {
      ...joyful,
      beaten: place(hurt.mouth === undefined ? dazed : stamp(dazed, mouths[hurt.mouth], 'M')),
      play,
    }),
  }

  return {
    animations,
    // Only a click asks for it, so the start does not wait for it.
    get burst() { return (burst ??= createBurstScene(reactions.burst, createJoy(joyful), coloursOf(recipe))) },
    acts,
    idles,
    stride: { left: strideLeft, right: strideRight },
  }
}
