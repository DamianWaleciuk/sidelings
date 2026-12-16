import type { Elements, RenderElement } from 'claude-code'

import { LANGUAGES, LANGUAGE_CODES } from '../../language'
import type { Language } from '../../language'
import type { PersonalityName } from '../../personalities'

export const SETTINGS_PANE = 'settings'
export const SETTINGS_ROWS = 16

type Parts = Pick<Elements['terminal'], 'Box' | 'Text' | 'Button' | 'Input'>

export type SettingsProps = {
  pet: string
  /** The personality in use, in a sentence, and the name or the words it was chosen by. */
  character: string
  chosen: string
  names: readonly PersonalityName[]
  /** What the pet speaks. */
  language: Language
  stats: readonly string[]
  /** Takes a personality's name, a description, or `reset`. */
  choose: (personality: string) => Promise<unknown>
  speak: (language: Language) => Promise<unknown>
  feed: () => Promise<unknown>
  close: () => Promise<unknown>
}

/** How the pet talks, and what it has eaten. */
export function drawSettingsPane({ Box, Text, Button, Input }: Parts, settings: SettingsProps): RenderElement {
  const { pet, character, chosen, names, language, stats, choose, speak, feed, close } = settings
  return (
    <Box flexDirection="column" rowGap={1}>
      <Box flexDirection="column">
        <Text bold>{`Personality of your ${pet}`}</Text>
        <Text>{character}</Text>
      </Box>
      <Box flexDirection="row" flexWrap="wrap" columnGap={1}>
        {names.map(name => (
          <Button key={`personality-${name}`} label={name === chosen ? `✓ ${name}` : name} dimColor={name !== chosen} onPress={() => choose(name)} />
        ))}
        <Button key="personality-reset" label="reset" dimColor onPress={() => choose('reset')} />
      </Box>
      <Input key="personality-own" label="Your own" placeholder="a grumpy pirate who teases, but kindly" submitLabel="Set" onSubmit={text => choose(text)} />
      <Box flexDirection="row" flexWrap="wrap" columnGap={1}>
        <Text bold>Speaks</Text>
        {LANGUAGE_CODES.map(code => (
          <Button key={`language-${code}`} label={code === language ? `✓ ${LANGUAGES[code].own}` : LANGUAGES[code].own} dimColor={code !== language} onPress={() => speak(code)} />
        ))}
      </Box>
      <Box flexDirection="column">
        <Text bold>Bowl</Text>
        {stats.map(line => (
          <Text>{line}</Text>
        ))}
      </Box>
      <Box flexDirection="row" columnGap={1}>
        <Button key="settings-feed" label="feed or take back" dimColor onPress={feed} />
        <Button key="close" label="close" role="dismiss" onPress={close} />
      </Box>
    </Box>
  )
}
