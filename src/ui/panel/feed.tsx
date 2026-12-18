import type { Elements, RenderElement } from 'claude-code'

import type { Creature } from '../../creatures/model/creature'
import { describeBowl, isHungry } from '../../food/bowl'
import type { Bowl } from '../../food/bowl'
import { showDollars, worthOf } from '../../food/costs'
import { foodsOf } from '../../food/foods'
import { capital } from '../../words'
import type { Wording } from '../../words'
import type { FeedActions } from '../panes/feed'
import { FOOD_PICTURE, ICONS, STILL_MS, menuStyles } from '../styles/panel'
import { LOOKS } from '../styles/theme'
import { label } from './label'
import { toSvg } from './svg'

/** The menu for the VS Code panel, which draws no more of a button than its words: a card for each food, with its button at the foot. */
export function drawFeedCards({ Box, Text, Button, Svg }: Elements['vscode'] | Elements['desktop'], pet: Creature, bowl: Bowl, words: Wording, { feed, take, close }: FeedActions): RenderElement {
  return (
    <Box {...menuStyles.menu}>
      <Box {...menuStyles.heading}>
        <Text {...LOOKS.title}>{words.feedYourPet}</Text>
        <Text>{describeBowl(bowl, words)}</Text>
      </Box>
      <Box {...menuStyles.cards}>
        {foodsOf(pet, words.language).map(({ id, name, tokens, palette, grid }) => {
          const { remarks, dollars } = worthOf(tokens, bowl.days)
          return (
            <Box {...menuStyles.card}>
              <Box {...menuStyles.food}>
                <Svg source={toSvg([{ grid, ms: STILL_MS }], palette)} alt="" width={FOOD_PICTURE} height={FOOD_PICTURE} />
                <Box {...menuStyles.words}>
                  <Text {...LOOKS.title}>{name}</Text>
                  <Text {...LOOKS.faint}>{`~${showDollars(dollars)}`}</Text>
                </Box>
              </Box>
              <Box {...menuStyles.words}>
                <Text>{words.tokens(words.count(tokens))}</Text>
                <Text {...LOOKS.faint}>{words.remarks(words.count(remarks))}</Text>
              </Box>
              <Button key={`food-${id}`} label={` ${capital(words.feed)} `} onPress={() => feed(tokens)} />
            </Box>
          )
        })}
      </Box>
      <Box {...menuStyles.buttons}>
        {!isHungry(bowl) && <Button key="take-half" label={label(ICONS.takeHalf, capital(words.takeHalf))} {...LOOKS.faint} onPress={() => take(Math.ceil(bowl.tokens / 2))} />}
        {!isHungry(bowl) && <Button key="take-all" label={label(ICONS.takeAll, capital(words.takeAll))} {...LOOKS.faint} onPress={() => take()} />}
        <Button key="close" role="dismiss" label={label(ICONS.close, capital(words.close))} {...LOOKS.faint} onPress={close} />
      </Box>
      <Text {...LOOKS.faint}>{words.nothingBought}</Text>
    </Box>
  )
}
