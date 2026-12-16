import type { Elements, RenderElement } from 'claude-code'

import type { Creature } from '../../creatures/model/creature'
import { describeBowl, isHungry } from '../../food/bowl'
import type { Bowl } from '../../food/bowl'
import { showDollars, worthOf } from '../../food/costs'
import { foodsOf } from '../../food/foods'
import type { Wording } from '../../words'
import { drawGrid } from '../grid'
import { feedStyles } from '../styles/panes'
import { LOOKS } from '../styles/theme'

export const FEED_PANE = 'feed'

type Parts = Pick<Elements['terminal'], 'Box' | 'Text' | 'Button'>

export type FeedActions = {
  feed: (tokens: number) => Promise<unknown>
  /** Takes tokens back, all of them unless told how many. */
  take: (tokens?: number) => Promise<unknown>
  close: () => Promise<unknown>
}

/** The menu: what there is to eat, what it costs, and what is in the bowl. */
export function drawFeedPane(parts: Parts, pet: Creature, bowl: Bowl, words: Wording, { feed, take, close }: FeedActions): RenderElement {
  const { Box, Text, Button } = parts
  return (
    <Box {...feedStyles.pane}>
      <Box {...feedStyles.heading}>
        <Text {...LOOKS.title}>{words.feedYourPet}</Text>
        <Text>{describeBowl(bowl, words)}</Text>
      </Box>
      <Box {...feedStyles.foods}>
        {foodsOf(pet, words.language).map(({ id, name, tokens, palette, grid }, index) => {
          const { remarks, dollars } = worthOf(tokens, bowl.days)
          const price = `~${showDollars(dollars)}`
          return (
            <Button key={`food-${id}`} hotkey={String(index + 1)} label={`${name}, ${words.tokens(words.count(tokens))}, ${price}`} onPress={() => feed(tokens)}>
              <Box {...feedStyles.food}>
                {drawGrid(parts, grid, palette)}
                <Text {...LOOKS.title}>{`${index + 1} ${name}`}</Text>
                <Text>{words.tokens(words.count(tokens))}</Text>
                <Text>{price}</Text>
                <Text {...LOOKS.faint}>{words.remarks(words.count(remarks))}</Text>
              </Box>
            </Button>
          )
        })}
      </Box>
      <Box {...feedStyles.buttons}>
        {!isHungry(bowl) && <Button key="take-half" hotkey="h" label={words.takeHalf} onPress={() => take(Math.ceil(bowl.tokens / 2))} />}
        {!isHungry(bowl) && <Button key="take-all" hotkey="t" label={words.takeAll} onPress={() => take()} />}
        <Button key="close" hotkey="c" role="dismiss" label={words.close} onPress={close} />
      </Box>
      <Text {...LOOKS.faint}>{words.nothingBought}</Text>
    </Box>
  )
}
