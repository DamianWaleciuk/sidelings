import type { ClientSurface, RenderElement } from 'claude-code'

import type { Act } from '../../../types'
import { TICK_MS, momentAt } from '../../creatures/model/animation'
import type { Grid, Palette } from '../../creatures/model/creature'
import { CELL_HEIGHT } from '../../creatures/model/paint'
import type { Play } from '../../creatures/model/play'
import { ROWS, petStyles } from '../styles/terminal'
import type { UiMessage } from './messages'

/** Away for less than this, the person is not greeted, unless the pet fell asleep. */
const MISSED_AFTER_MS = 30_000

/** `scale` is how many times larger it is drawn, from `scaleIn`, once unless told. With `hasBurst` the region is `burstRows` higher, all of `ROWS.burst` unless told. */
export type PetProps = Act & { creature: string; scale?: number; burstRows?: number }

/** What it plays, and how far into it the step shown begins: in ms, so that it plays on from there where a burst loses its room. */
export type Playing = Act & { creature: string; hasBurst: boolean; ms: number }

/** How each drawing on the screen plays an act now: the clock below is set only once, and asks this. */
const plays = new WeakMap<object, (act: Act & { creature: string }) => Play | undefined>()

/** Plays the pet's animation on the drawing surface itself, so no hook runs per frame. `find` tells how an act is played, and `draw` draws a step. With `isHollow` the blanks of a drawing would let clicks through, so something unseen takes them. */
export function playPet(
  { creature, mood: asked, id, hasBurst = false, burstRows = ROWS.burst }: Omit<PetProps, 'scale'>,
  surface: ClientSurface<Playing>,
  find: (act: Act & { creature: string }) => Play | undefined,
  draw: (grid: Grid, palette: Palette) => RenderElement,
  isHollow = false,
): RenderElement {
  const { Box } = surface.elements
  plays.set(surface, find)

  // With nothing to do and nobody looking, it is bored.
  const mood = asked === 'idle' && !surface.isWindowFocused ? 'bored' : asked
  const playing = surface.state
  const post = (message: UiMessage) => surface.post(message)

  // What bursts over the pet is not the pet.
  const petFrom = hasBurst ? burstRows : 0
  surface.onPointer(({ type, y }) => {
    if (type === 'down' && y >= petFrom) post({ type: 'pet' })
  })

  if (playing === undefined) {
    let shown = ''
    let heldMs = 0
    let awayMs = 0
    surface.every(TICK_MS, () => {
      if (!surface.isWindowFocused) awayMs += TICK_MS
      else {
        if (awayMs >= MISSED_AFTER_MS || (awayMs > 0 && surface.state?.mood === 'sleep')) post({ type: 'back' })
        awayMs = 0
      }

      const now = surface.state
      if (now === undefined || surface.isMotionReduced) return

      const played = plays.get(surface)?.(now)
      if (!played) return

      const frame = `${now.creature}:${now.mood}:${now.id}:${now.ms}`
      heldMs = frame === shown ? heldMs + TICK_MS : TICK_MS
      shown = frame
      const { animation, isOnce } = played
      const { leftMs } = momentAt(animation, now.ms, isOnce)
      if (heldMs >= leftMs) surface.setState({ ...now, ms: now.ms + leftMs })
    })
  }

  const isCurrent = playing?.id === id && playing.mood === mood && playing.creature === creature
  const ms = isCurrent ? playing.ms : 0
  if (!isCurrent || playing.hasBurst !== hasBurst) surface.setState({ creature, mood, id, hasBurst, ms })

  const play = find({ creature, mood, id, hasBurst })
  if (!play) return <Box />
  const { animation, palette, isOnce } = play
  const { grid } = surface.isMotionReduced ? play.still : momentAt(animation, ms, isOnce).step
  const cutDots = hasBurst ? (ROWS.burst - burstRows) * CELL_HEIGHT : 0

  return (
    <Box {...petStyles.region}>
      <Box {...petStyles.drawing}>{draw(grid.slice(cutDots), palette)}</Box>
      {isHollow && <Box {...petStyles.hearing} height={(grid.length - cutDots) / CELL_HEIGHT - petFrom} />}
    </Box>
  )
}
