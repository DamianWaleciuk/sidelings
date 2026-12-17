import type { Elements, RenderElement } from 'claude-code'

import type { Clearable } from '../../../types'
import { GENDERS, LANGUAGES, LANGUAGE_CODES } from '../../language'
import type { Gender, Language } from '../../language'
import type { Wording } from '../../words'
import { settingsStyles } from '../styles/panes'
import { CHOSEN, LOOKS } from '../styles/theme'

export const SETTINGS_PANE = 'settings'

const CLEARABLE = ['use', 'together'] as const satisfies readonly Clearable[]

type Parts = Pick<Elements['terminal'], 'Box' | 'Text' | 'Button'>

export type SettingsProps = {
  words: Wording
  gender: Gender
  stats: readonly string[]
  /** What waits for a second click. */
  clearing: Clearable | null
  speak: (language: Language) => Promise<unknown>
  address: (gender: Gender) => Promise<unknown>
  clear: (what: Clearable) => Promise<unknown>
  feed: () => Promise<unknown>
  close: () => Promise<unknown>
}

/** The language of the pet and its menus, how it speaks to the person, what it has eaten, and what of the profile to clear. */
export function drawSettingsPane({ Box, Text, Button }: Parts, { words, gender, stats, clearing, speak, address, clear, feed, close }: SettingsProps): RenderElement {
  const choice = (key: string, label: string, isChosen: boolean, choose: () => Promise<unknown>) => (
    <Button key={key} label={isChosen ? `${CHOSEN}${label}` : label} dimColor={!isChosen} onPress={choose} />
  )
  return (
    <Box {...settingsStyles.pane}>
      <Box {...settingsStyles.part}>
        <Text {...LOOKS.title}>{words.languageTitle}</Text>
        <Box {...settingsStyles.choices}>{LANGUAGE_CODES.map(code => choice(`language-${code}`, LANGUAGES[code].own, code === words.language, () => speak(code)))}</Box>
      </Box>
      <Box {...settingsStyles.part}>
        <Text {...LOOKS.title}>{words.genderTitle}</Text>
        <Box {...settingsStyles.choices}>{GENDERS.map(one => choice(`gender-${one}`, words.genders[one], one === gender, () => address(one)))}</Box>
      </Box>
      <Box {...settingsStyles.part}>
        <Text {...LOOKS.title}>{words.bowl}</Text>
        {stats.map(line => (
          <Text>{line}</Text>
        ))}
      </Box>
      <Box {...settingsStyles.part}>
        <Text {...LOOKS.title}>{words.profileTitle}</Text>
        <Box {...settingsStyles.choices}>
          {CLEARABLE.map(what => (
            <Button key={`clear-${what}`} label={clearing === what ? words.clearSure : words.clear[what]} {...(clearing === what ? {} : LOOKS.faint)} onPress={() => clear(what)} />
          ))}
        </Box>
      </Box>
      <Box {...settingsStyles.buttons}>
        <Button key="settings-feed" label={words.feedOrTake} {...LOOKS.faint} onPress={feed} />
        <Button key="close" label={words.close} role="dismiss" onPress={close} />
      </Box>
    </Box>
  )
}
