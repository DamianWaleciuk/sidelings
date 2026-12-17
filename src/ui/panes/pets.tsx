import type { Elements, RenderElement } from 'claude-code'

import type { Creature } from '../../creatures/model/creature'
import type { Owned } from '../../pet/collection'
import type { Wording } from '../../words'
import { petsStyles } from '../styles/panes'
import { CHOSEN, LOOKS } from '../styles/theme'

export const PETS_PANE = 'pets'

type Parts = Pick<Elements['terminal'], 'Box' | 'Text' | 'Button'>

export type PetsProps = {
  owned: readonly Owned[]
  words: Wording
  /** The id of the one that is out, or none while nobody is shown. */
  chosen: string | undefined
  /** Draws a creature sitting still, as the surface can. */
  portrait: (creature: Creature) => RenderElement
  /** Draws its stars, as large as on the card. */
  stars: (creature: Creature) => RenderElement
  columns: number
  /** How high a full window is. Given, the tiles scroll, and the terminal ignores this height, as for every box around one that scrolls. */
  rows?: number
  choose: (id: string) => Promise<unknown>
  hide: () => Promise<unknown>
  close: () => Promise<unknown>
}

/** The person's creatures to choose from, a tile each, or nobody at all. */
export function drawPetsPane({ Box, Text, Button }: Parts, pets: PetsProps): RenderElement {
  const { owned, words, chosen, portrait, stars, columns, rows, choose, hide, close } = pets
  return (
    <Box {...petsStyles.pane} width={columns} minHeight={rows}>
      <Text {...LOOKS.title}>{words.yourPets}</Text>
      <Box key="creatures" {...(rows === undefined ? {} : petsStyles.scrolled)}>
        <Box {...petsStyles.tiles}>
          {owned.map(({ creature, since }, index) => {
            const { id, palette, about } = creature
            const isOut = id === chosen
            return (
              <Box key={`tile-${id}`} {...petsStyles.tile} borderColor={isOut ? palette.O : undefined} borderDimColor={!isOut}>
                {portrait(creature)}
                <Text {...LOOKS.title} color={palette.O}>{about[words.language].name}</Text>
                {stars(creature)}
                <Text {...LOOKS.faint}>{words.day(since)}</Text>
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
