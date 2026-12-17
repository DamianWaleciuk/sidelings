import type { Elements, RenderElement } from 'claude-code'

import type { Creature } from '../../creatures/model/creature'
import type { Owned } from '../../pet/collection'
import { statsOf } from '../../pet/nature'
import { petName } from '../../words'
import type { Wording } from '../../words'
import { TILE, petsStyles } from '../styles/panes'
import { CHOSEN, LOOKS } from '../styles/theme'
import type { CardArt } from './card'

export const PETS_PANE = 'pets'

type Parts = Pick<Elements['terminal'], 'Box' | 'Text' | 'Button'>

export type PetsProps = {
  owned: readonly Owned[]
  /** The eggs that wait to be opened. */
  eggs?: number
  /** Draws one, under this key, which a click on it opens too. */
  egg?: (key: string) => RenderElement
  openEgg?: () => Promise<unknown>
  words: Wording
  /** The id of the one that is out, or none while nobody is shown. */
  chosen: string | undefined
  /** Draws a creature sitting still, as the surface can. */
  portrait: (creature: Creature) => RenderElement
  /** Draws its stars, as large as on the card. */
  stars: (creature: Creature) => RenderElement
  /** Draws stats with bars of this colour, as on the card. */
  stats: (colour: string) => CardArt['stats']
  columns: number
  /** How high a full window is. Given, the tiles scroll, and the terminal ignores this height, as for every box around one that scrolls. */
  rows?: number
  choose: (id: string) => Promise<unknown>
  hide: () => Promise<unknown>
  close: () => Promise<unknown>
}

/** The person's creatures to choose from, a tile each, or nobody at all. Eggs come first, so that nobody has to look for them. */
export function drawPetsPane({ Box, Text, Button }: Parts, pets: PetsProps): RenderElement {
  const { owned, eggs = 0, egg, openEgg, words, chosen, portrait, stars, stats, columns, rows, choose, hide, close } = pets
  return (
    <Box {...petsStyles.pane} width={columns} minHeight={rows}>
      <Text {...LOOKS.title}>{words.yourPets}</Text>
      <Box key="creatures" {...(rows === undefined ? {} : petsStyles.scrolled)}>
        <Box {...petsStyles.tiles}>
          {egg && openEgg && Array.from({ length: eggs }, (_, index) => (
            <Box key={`tile-egg-${index}`} {...petsStyles.tile}>
              <Box {...petsStyles.egg}>
                <Box {...petsStyles.eggDrawing}>
                  {egg(`egg-${index}`)}
                  <Box {...petsStyles.eggName}>
                    <Text {...LOOKS.title}>{words.egg}</Text>
                  </Box>
                </Box>
              </Box>
              <Box {...petsStyles.choice}>
                <Button key={`open-egg-${index}`} hotkey={index === 0 ? 'o' : undefined} label={words.openEgg} onPress={openEgg} />
              </Box>
            </Box>
          ))}
          {owned.map(({ creature, since }, index) => {
            const { id, palette } = creature
            const isOut = id === chosen
            return (
              <Box key={`tile-${id}`} {...petsStyles.tile} borderColor={isOut ? palette.O : undefined} borderDimColor={!isOut}>
                {portrait(creature)}
                <Text {...LOOKS.title} color={palette.O}>{petName(creature, words.language)}</Text>
                {stars(creature)}
                <Text {...LOOKS.faint}>{words.day(since)}</Text>
                <Box {...petsStyles.stats}>{stats(palette.O)(statsOf(creature.nature, words), TILE.inside, TILE.spacing)}</Box>
                <Box {...petsStyles.choice}>
                  <Button key={`pet-${id}`} hotkey={index < 9 ? String(index + 1) : undefined} label={isOut ? `${CHOSEN}${words.chosen}` : words.choose} onPress={() => choose(id)} />
                </Box>
              </Box>
            )
          })}
        </Box>
      </Box>
      <Box {...petsStyles.buttons}>
        <Button key="hide" hotkey="h" label={`${chosen === undefined ? CHOSEN : ''}${words.hide}`} onPress={hide} />
        <Button key="close" hotkey="c" role="dismiss" label={words.close} onPress={close} />
      </Box>
    </Box>
  )
}
