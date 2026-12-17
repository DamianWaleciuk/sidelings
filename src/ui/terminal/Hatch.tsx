import type { ClientModule } from 'claude-code'

import type { Hatching } from '../../../types'
import { CREATURES } from '../../creatures/catalog'
import { TICK_MS } from '../../creatures/model/animation'
import type { Grid } from '../../creatures/model/creature'
import { HATCH_MS, hatchAt } from '../../creatures/model/hatch-timeline'
import { CELL_HEIGHT, CELL_WIDTH, paint } from '../../creatures/model/paint'
import type { Run } from '../../creatures/model/paint'
import { HARD_SPACE, columnsOf } from '../../text-width'
import { NAME_MS } from '../hatch/motion'
import { floorOf, restingEggAt, sceneAt } from '../hatch/scene'
import { shadowOf } from '../hatch/shadow'
import { HATCH_CAPTION_ROW, HATCH_SIZE } from '../styles/terminal'
import { DRAWING, LOOKS } from '../styles/theme'
import type { UiMessage } from './messages'

/** `caption` is what to do with the egg, `name` whose name is told at the end. In characters. */
export type HatchProps = Pick<Hatching, 'phase' | 'creature' | 'id'> & { columns: number; rows: number; caption: string; name?: string }

/** How far it is, the clock of the rays, which goes on where the rest waits, and the id of the opening whose end was told. */
type Playing = { id: number; ms: number; turn: number; told?: number }

/** With reduced motion there is one picture, as of so long after the creature came: nothing flies any more. */
const STILL_MS = HATCH_MS + 5_000

let shadows: readonly Grid[] | undefined
/** Of every creature, drawn as the first egg opens. */
const allShadows = () => (shadows ??= Object.values(CREATURES).map(({ still }) => shadowOf(still)))

/** Neighbours of one colour as one text. A gap has no colour, so it goes with what is before it. */
function joined(runs: readonly Run[]): Run[] {
  const line: Run[] = []
  for (const run of runs) {
    const last = line.at(-1)
    if (last && (run.color === undefined || last.color === run.color)) last.text += run.text
    else line.push({ ...run })
  }
  return line
}

/** The part of a line from one column to another. All of its characters are one wide. */
function cut(runs: readonly Run[], from: number, to: number): Run[] {
  let at = 0
  return runs.flatMap(run => {
    const start = at
    at += run.text.length
    const text = run.text.slice(Math.max(0, from - start), Math.max(0, to - start))
    return text === '' ? [] : [{ ...run, text }]
  })
}

/** The large egg, and all that comes of a click on it, on the drawing surface itself. */
const Hatch: ClientModule<HatchProps, Playing> = ({ phase, creature: drawn, id, columns, rows, caption, name }, surface) => {
  const { Box, Text } = surface.elements
  const post = (message: UiMessage) => surface.post(message)
  surface.onPointer(({ type }) => {
    if (type === 'down') post({ type: 'egg' })
  })

  const playing = surface.state
  if (playing === undefined) {
    surface.every(TICK_MS, () => {
      const now = surface.state
      if (now !== undefined && !surface.isMotionReduced) surface.setState({ ...now, ms: now.ms + TICK_MS, turn: now.turn + TICK_MS })
    })
  }

  const creature = drawn === undefined ? undefined : CREATURES[drawn]
  const before = playing?.id === id ? playing : { id, ms: 0, turn: 0 }
  // The hooks module tells when the creature is there, and it waits for that however long.
  const ms = phase === 'shown' ? Math.max(HATCH_MS, before.ms) : phase === 'hatching' ? Math.min(before.ms, HATCH_MS - 1) : before.ms
  // At its end, or at once with reduced motion as nothing is played, it tells so: once, and where the timer of the hooks module was lost too.
  const isPlayed = phase === 'hatching' && (surface.isMotionReduced || ms === HATCH_MS - 1) && before.told !== id
  if (playing?.id !== id || ms !== before.ms || isPlayed) surface.setState({ ...before, ms, ...(isPlayed && { told: id }) })
  if (isPlayed) post({ type: 'hatched' })

  const scale = columns >= HATCH_SIZE.large.columns && rows >= HATCH_SIZE.large.rows ? 2 : 1
  const size = { width: columns * CELL_WIDTH, height: rows * CELL_HEIGHT, scale } as const
  const shown = surface.isMotionReduced ? STILL_MS : ms
  const { grid, palette } =
    creature === undefined
      ? restingEggAt(ms, size, surface.isMotionReduced)
      : sceneAt(shown, { creature, shadows: allShadows(), target: Object.values(CREATURES).indexOf(creature), turn: before.turn, ...size })

  const { part, ms: partMs } = hatchAt(shown)
  const words = creature === undefined ? caption : part === 'spinning' ? '?' : part === 'holding' ? '!' : part === 'shown' && partMs > NAME_MS ? (name ?? '') : ''
  const look = creature === undefined ? LOOKS.faint : { ...LOOKS.title, color: part === 'shown' ? creature.palette.O : undefined }
  const said = words === '' ? '' : `${HARD_SPACE}${words.replaceAll(' ', HARD_SPACE)}${HARD_SPACE}`
  const from = Math.max(0, Math.floor((columns - columnsOf(said)) / 2))

  const drawRuns = (runs: readonly Run[]) => joined(runs).map(({ text, color }) => <Text color={color}>{text}</Text>)
  return (
    <Box {...DRAWING} width={columns}>
      {paint(grid, palette).map((runs, row) =>
        said !== '' && row === floorOf(size.height) / CELL_HEIGHT + HATCH_CAPTION_ROW ? (
          <Text>
            {drawRuns(cut(runs, 0, from))}
            <Text {...look}>{said}</Text>
            {drawRuns(cut(runs, from + columnsOf(said), columns))}
          </Text>
        ) : (
          <Text>{drawRuns(runs)}</Text>
        ),
      )}
    </Box>
  )
}

export default Hatch
