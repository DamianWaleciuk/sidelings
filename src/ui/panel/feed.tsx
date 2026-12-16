import type { Elements, RenderElement } from 'claude-code'

import type { Creature } from '../../creatures/model/creature'
import { describeBowl, isHungry } from '../../food/bowl'
import type { Bowl } from '../../food/bowl'
import { showDollars, showTokens, worthOf } from '../../food/costs'
import { foodsOf } from '../../food/foods'
import type { FeedActions } from '../panes/feed'
import { label } from './label'
import { toSvg } from './svg'

/** Pixels the drawing of a food takes: three for each of its dots. */
const PICTURE = 36
/** Four cards in a row where the panel has the room, else fewer. */
const CARD_COLUMNS = 18

/** The menu for the VS Code panel, which draws no more of a button than its words: a card for each food, with its button at the foot. */
export function drawFeedCards({ Box, Text, Button, Svg }: Elements['vscode'], pet: Creature, bowl: Bowl, { feed, take, close }: FeedActions): RenderElement {
  return (
    <Box flexDirection="column" rowGap={0.6}>
      <Box flexDirection="column">
        <Text bold>{`Feed your ${pet.id}`}</Text>
        <Text>{describeBowl(bowl)}</Text>
      </Box>
      <Box flexDirection="row" flexWrap="wrap" alignItems="stretch" columnGap={1.5} rowGap={0.5}>
        {foodsOf(pet).map(({ id, tokens, palette, grid }) => {
          const { remarks, dollars } = worthOf(tokens, bowl.days)
          return (
            <Box flexDirection="column" flexShrink={0} width={CARD_COLUMNS} borderStyle="round" paddingX={1} paddingY={0.4} rowGap={0.4}>
              <Box flexDirection="row" flexWrap="nowrap" alignItems="center" columnGap={1}>
                <Svg source={toSvg([{ grid, ms: 1000 }], palette)} alt="" width={PICTURE} height={PICTURE} />
                <Box flexDirection="column">
                  <Text bold>{id}</Text>
                  <Text dimColor>{`~${showDollars(dollars)}`}</Text>
                </Box>
              </Box>
              <Box flexDirection="column">
                <Text>{`${showTokens(tokens)} tokens`}</Text>
                <Text dimColor>{`~${showTokens(remarks)} remarks`}</Text>
              </Box>
              <Button key={`food-${id}`} label={` Feed ${id} `} onPress={() => feed(tokens)} />
            </Box>
          )
        })}
      </Box>
      <Box flexDirection="row" flexWrap="wrap" columnGap={1} rowGap={0.4}>
        {!isHungry(bowl) && <Button key="take-half" label={label('🥄', 'Take half back')} dimColor onPress={() => take(Math.ceil(bowl.tokens / 2))} />}
        {!isHungry(bowl) && <Button key="take-all" label={label('🥣', 'Take it all back')} dimColor onPress={() => take()} />}
        <Button key="close" role="dismiss" label={label('✕', 'Close')} dimColor onPress={close} />
      </Box>
      <Text dimColor>Nothing is bought here: you let the pet use up to this many tokens of your own account, on Haiku.</Text>
    </Box>
  )
}
