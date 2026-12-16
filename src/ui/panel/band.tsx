import type { Elements, RenderElement } from 'claude-code'

import type { Bubble, Mood } from '../../../types'
import { EMPTY } from '../../creatures/model/creature'
import type { Animation, Creature, Grid } from '../../creatures/model/creature'
import { isHungry } from '../../food/bowl'
import type { Bowl } from '../../food/bowl'
import { LAMPS, LAMP_PALETTE } from '../../pet/lamp'
import { capital } from '../../words'
import type { Wording } from '../../words'
import { FULL_WIDTH, drawBubble, roomForBubble } from './bubble'
import { COLUMN, drawClickArea } from './click-area'
import { label } from './label'
import type { Stroll } from './stroll'
import { toSvg } from './svg'
import { createWalk } from './walk'

/** Pixels a dot of the drawing takes. */
const DOT = 2
/** The share of the band the pet walks over; the rest is for the buttons. */
const TRACK_SHARE = 0.5
const MAX_TRACK = 240
/** What the widest button takes, in columns, so that a narrow panel does not break its words. */
const BUTTON_COLUMNS = 18
const ICON_COLUMNS = 3
const GAPS = 2

export type BandActions = Record<'feed' | 'stats' | 'pets' | 'pet' | 'sleep' | 'wake' | 'settings' | 'hush', () => Promise<unknown>>
export type BandProps = {
  pet: Creature
  mood: Mood
  bubble: Bubble | null
  bowl: Bowl
  words: Wording
  columns: number
  stroll: Stroll
  now: number
  actions: BandActions
}

/** How wide the track is, in dots: wide enough for a whole bubble where the buttons leave the room. */
export function trackOf(pet: Creature, columns: number): number {
  const share = columns * COLUMN * TRACK_SHARE
  const left = (columns - BUTTON_COLUMNS - ICON_COLUMNS - GAPS) * COLUMN
  return Math.max(pet.width, Math.min(MAX_TRACK, Math.floor(Math.max(share, Math.min(FULL_WIDTH, left)) / DOT)))
}

const shift = ([first, ...rest]: Animation, x: number): Animation => [{ ...first, x }, ...rest.map(step => ({ ...step, x }))]

/** Puts a drawing at the foot of an empty one this high. */
const atFoot = (grid: Grid, rows: number): Grid => [...Array.from({ length: rows - grid.length }, () => EMPTY.repeat(grid[0]?.length ?? 0)), ...grid]

/**
 * The pet for the VS Code panel, which has no room beside the prompt and runs
 * no drawing code: pictures in the band above it. The buttons are in a row at the
 * top, what is in the bowl at the foot, the pet strolls on the right, and the
 * settings are in the corner. The room
 * for its bubble and lamp is always kept, so that nothing moves when they show.
 * While it speaks, or does anything but stroll, it stays where it is. The frame
 * and the plugin's name around the band are the editor's own.
 */
export function drawPetBand(elements: Elements['vscode'], band: BandProps): RenderElement {
  const { Box, Text, Button, Svg, Markdown } = elements
  const { pet, mood, bubble, bowl, words, columns, stroll, now, actions } = band
  const track = trackOf(pet, columns)
  const trackWidth = track * DOT
  const walk = createWalk(pet, track)

  const isStrolling = bubble === null && (mood === 'idle' || mood === 'work')
  const x = isStrolling ? 0 : stroll.stop(walk, now)
  const picture = isStrolling
    ? toSvg(stroll.go(walk, now), pet.palette, { width: track, isOnce: true, still: walk[0] })
    : toSvg(shift(pet.animations[mood], x), pet.palette, { width: track })

  const speech = bubble === null ? undefined : drawBubble(bubble.text, { trackWidth, middle: (x + pet.width / 2) * DOT, outline: pet.palette.O })
  const lamp = LAMPS[mood]
  const roomRows = Math.ceil((speech?.height ?? roomForBubble(trackWidth)) / DOT)
  const drawAbove = () => {
    if (speech) return speech.source
    const grid = atFoot(lamp ?? [EMPTY.repeat(pet.width)], roomRows)
    return toSvg([{ grid, ms: 1000, x: x + Math.floor((pet.width - (grid[0]?.length ?? 0)) / 2) }], LAMP_PALETTE, { width: track })
  }

  const isEmpty = isHungry(bowl)
  return (
    // Stretched in so many words: beside a lone button the editor would line the columns up by their text.
    <Box flexDirection="row" flexWrap="nowrap" alignItems="stretch" justifyContent="space-between" columnGap={1}>
      <Box flexDirection="column" justifyContent="space-between" flexShrink={1} flexGrow={1} minWidth={BUTTON_COLUMNS}>
        <Box flexDirection="row" flexWrap="wrap" columnGap={1} rowGap={0.15}>
          {/* Solid only when it is the thing to do; the rest are light outlines. */}
          <Button key="feed" label={label(pet.foodIcon, capital(words.feed))} dimColor={!isEmpty} variant={isEmpty ? 'primary' : 'secondary'} onPress={actions.feed} />
          {mood === 'bed' ? (
            <Button key="wake" label={label('☀️', capital(words.wake))} dimColor onPress={actions.wake} />
          ) : (
            <Button key="sleep" label={label('🌙', capital(words.sleep))} dimColor onPress={actions.sleep} />
          )}
          {/* On a line of its own, under the first two. */}
          <Box width="100%" flexDirection="row" flexWrap="wrap" columnGap={1} rowGap={0.15}>
            <Button key="stats" label={label('📊', capital(words.statsTitle))} dimColor onPress={actions.stats} />
            <Button key="pets" label={label('🐾', capital(words.pets))} dimColor onPress={actions.pets} />
          </Box>
        </Box>
        <Text dimColor>{isEmpty ? words.bowlEmpty : words.inBowl(words.count(bowl.tokens))}</Text>
      </Box>
      <Box flexDirection="column" justifyContent="flex-end" flexShrink={0} width={trackWidth / COLUMN}>
        <Svg source={drawAbove()} alt={bubble?.text ?? (lamp ? 'a lamp' : '')} width={trackWidth} height={roomRows * DOT} />
        {speech && drawClickArea(elements, { key: 'close', left: speech.left, width: speech.width, height: speech.height, onPress: actions.hush })}
        <Svg
          source={picture}
          alt={`${pet.id}, ${isStrolling ? 'strolling' : mood}`}
          width={trackWidth}
          height={pet.height * DOT}
        />
        {/* All of the track, as a picture that plays by itself does not tell where the pet is. */}
        {drawClickArea(elements, { key: 'pet', width: trackWidth, height: pet.height * DOT, onPress: actions.pet })}
      </Box>
      {/* A button of one sign gets a frame or an underline; a link with a press of its own gets neither, but takes all the width it is given. */}
      <Box flexShrink={0} width={ICON_COLUMNS}>
        <Markdown key="settings" text="[⚙️](https://settings.invalid)" onLinkPress={actions.settings} />
      </Box>
    </Box>
  )
}
