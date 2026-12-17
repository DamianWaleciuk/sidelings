import type { Elements, RenderElement } from 'claude-code'

import type { Act, Bubble } from '../../../types'
import { BURST_HEIGHT } from '../../click-rules'
import { EMPTY } from '../../creatures/model/creature'
import type { Animation, Creature, Grid, Step } from '../../creatures/model/creature'
import { playOf } from '../../creatures/model/play'
import { isHungry } from '../../food/bowl'
import type { Bowl } from '../../food/bowl'
import { LAMPS, LAMP_PALETTE } from '../../pet/lamp'
import { capital } from '../../words'
import type { Wording } from '../../words'
import { BAND, BUBBLE, COLUMN, ICONS, STILL_MS, bandStyles, feedButton } from '../styles/panel'
import { LOOKS } from '../styles/theme'
import { drawBubble, roomForBubble } from './bubble'
import { drawClickArea } from './click-area'
import { label } from './label'
import type { Stroll } from './stroll'
import { playing, toSvg } from './svg'
import { createWalk } from './walk'

export type BandActions = Record<'feed' | 'stats' | 'pets' | 'profile' | 'pet' | 'sleep' | 'wake' | 'settings' | 'hush', () => Promise<unknown>>
export type BandProps = {
  pet: Creature
  act: Act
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
  const share = columns * COLUMN * BAND.trackShare
  const left = (columns - BAND.buttonColumns - BAND.iconColumns - BAND.gaps) * COLUMN
  return Math.max(pet.width, Math.min(BAND.maxTrack, Math.floor(Math.max(share, Math.min(BUBBLE.fullWidth, left)) / BAND.dot)))
}

/** What opens the settings. A button of one sign gets a frame or an underline; a link with a press of its own gets neither, but takes all the width it is given. */
const drawCog = ({ Box, Markdown }: Pick<Elements['vscode'], 'Box' | 'Markdown'>, open: () => Promise<unknown>): RenderElement => (
  <Box {...bandStyles.corner}>
    <Markdown key="settings" text={`[${ICONS.settings}](https://settings.invalid)`} onLinkPress={open} />
  </Box>
)

/** The band of somebody with no pet yet: where the egg is, and the buttons that need no pet. */
export function drawEmptyBand(elements: Elements['vscode'], words: Wording, actions: Pick<BandActions, 'pets' | 'profile' | 'settings'>): RenderElement {
  const { Box, Text, Button } = elements
  return (
    <Box {...bandStyles.band}>
      <Box {...bandStyles.controls}>
        <Box {...bandStyles.buttons}>
          <Button key="pets" label={label(ICONS.pets, capital(words.pets))} {...feedButton.wanted} onPress={actions.pets} />
          <Button key="profile" label={label(ICONS.profile, capital(words.profile))} {...LOOKS.faint} onPress={actions.profile} />
        </Box>
        <Text {...LOOKS.faint}>{words.eggFirst}</Text>
      </Box>
      {drawCog(elements, actions.settings)}
    </Box>
  )
}

/** Puts a drawing at the foot of an empty one this high. */
const atFoot = (grid: Grid, rows: number): Grid => [...Array.from({ length: rows - grid.length }, () => EMPTY.repeat(grid[0]?.length ?? 0)), ...grid]

/**
 * The pet for the VS Code panel, which has no room beside the prompt and runs
 * no drawing code: pictures in the band above it. The buttons are in rows at the
 * top, what is in the bowl at the foot, the pet strolls on the right, and the
 * settings are in the corner. The room
 * for its bubble, lamp and burst is always kept, so that nothing moves when they show.
 * While it speaks, or does anything but stroll, it stays where it is. The frame
 * and the plugin's name around the band are the editor's own.
 */
export function drawPetBand(elements: Elements['vscode'], band: BandProps): RenderElement {
  const { Box, Text, Button, Svg } = elements
  const { pet, act: { mood, id, hasBurst = false }, bubble, bowl, words, columns, stroll, now, actions } = band
  const track = trackOf(pet, columns)
  const trackWidth = track * BAND.dot
  const walk = createWalk(pet, track)

  const isStrolling = bubble === null && (mood === 'idle' || mood === 'work')
  const x = isStrolling ? 0 : stroll.stop(walk, now)
  const isBursting = hasBurst && bubble === null
  // Standing, it idles in the same order every time.
  const play = playOf(pet, { mood, id: 0, hasBurst: isBursting })
  /** What it plays, at its place, or the part of it that `cut` leaves. */
  const drawPlay = (cut: (grid: Grid) => Grid) => {
    const placed = (step: Step): Step => ({ ...step, grid: cut(step.grid), x })
    const [first, ...rest] = play.animation
    const steps: Animation = [placed(first), ...rest.map(placed)]
    return toSvg(steps, play.palette, { ...playing({ ...play, still: placed(play.still) }, id), width: track })
  }
  const picture = isStrolling
    ? toSvg(stroll.go(walk, now), pet.palette, { width: track, isOnce: true, still: walk[0] })
    : drawPlay(grid => (isBursting ? grid.slice(BURST_HEIGHT) : grid))

  const speech = bubble === null ? undefined : drawBubble(bubble.text, { trackWidth, middle: (x + pet.width / 2) * BAND.dot, outline: pet.palette.O })
  const lamp = LAMPS[mood]
  const roomRows = Math.ceil((speech?.height ?? roomForBubble(trackWidth)) / BAND.dot)
  const drawAbove = () => {
    if (speech) return speech.source
    // The scene is in two pictures, as the room over the pet is one of its own. Both are new at once, so they play together.
    if (isBursting) return drawPlay(grid => atFoot(grid.slice(0, BURST_HEIGHT), roomRows))
    const grid = atFoot(lamp ?? [EMPTY.repeat(pet.width)], roomRows)
    return toSvg([{ grid, ms: STILL_MS, x: x + Math.floor((pet.width - (grid[0]?.length ?? 0)) / 2) }], LAMP_PALETTE, { width: track })
  }

  const isEmpty = isHungry(bowl)
  return (
    <Box {...bandStyles.band}>
      <Box {...bandStyles.controls}>
        <Box {...bandStyles.buttons}>
          <Button key="feed" label={label(pet.foodIcon, capital(words.feed))} {...(isEmpty ? feedButton.wanted : feedButton.usual)} onPress={actions.feed} />
          {mood === 'bed' ? (
            <Button key="wake" label={label(ICONS.wake, capital(words.wake))} {...LOOKS.faint} onPress={actions.wake} />
          ) : (
            <Button key="sleep" label={label(ICONS.sleep, capital(words.sleep))} {...LOOKS.faint} onPress={actions.sleep} />
          )}
          <Box {...bandStyles.moreButtons}>
            <Button key="stats" label={label(ICONS.stats, capital(words.statsTitle))} {...LOOKS.faint} onPress={actions.stats} />
            <Button key="pets" label={label(ICONS.pets, capital(words.pets))} {...LOOKS.faint} onPress={actions.pets} />
          </Box>
          <Box {...bandStyles.moreButtons}>
            <Button key="profile" label={label(ICONS.profile, capital(words.profile))} {...LOOKS.faint} onPress={actions.profile} />
          </Box>
        </Box>
        <Text {...LOOKS.faint}>{isEmpty ? words.bowlEmpty : words.inBowl(words.count(bowl.tokens))}</Text>
      </Box>
      <Box {...bandStyles.track} width={trackWidth / COLUMN}>
        <Svg source={drawAbove()} alt={bubble?.text ?? (lamp ? 'a lamp' : '')} width={trackWidth} height={roomRows * BAND.dot} />
        {speech && drawClickArea(elements, { key: 'close', left: speech.left, width: speech.width, height: speech.height, onPress: actions.hush })}
        <Svg
          source={picture}
          alt={`${pet.id}, ${isStrolling ? 'strolling' : mood}`}
          width={trackWidth}
          height={pet.height * BAND.dot}
        />
        {/* All of the track, as a picture that plays by itself does not tell where the pet is. */}
        {drawClickArea(elements, { key: 'pet', width: trackWidth, height: pet.height * BAND.dot, onPress: actions.pet })}
      </Box>
      {drawCog(elements, actions.settings)}
    </Box>
  )
}
