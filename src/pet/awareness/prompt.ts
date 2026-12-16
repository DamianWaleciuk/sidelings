import type { Topic } from '../../creatures/model/personality'

/**
 * Beginnings of words; the first topic that fits wins. The pet speaks English
 * only, but reads Polish prompts too, and beginnings make Polish endings not matter.
 */
const WORDS: ReadonlyArray<readonly [Topic, readonly string[]]> = [
  ['thanks', ['thanks', 'thank you', 'thx', 'dzięki', 'dzieki', 'dziękuj', 'dziekuj']],
  ['login', ['login', 'log in', 'sign in', 'password', 'oauth', 'logowan', 'zalogow', 'hasł', 'hasło']],
  ['tests', ['test']],
  ['refactor', ['refactor', 'clean up', 'cleanup', 'refaktor', 'posprząt', 'posprzat', 'uporządk', 'uporzadk']],
  ['database', ['database', 'sql', 'postgres', 'supabase', 'migration', 'baz danych', 'baza danych', 'bazy danych', 'bazę danych', 'migracj']],
  ['release', ['release', 'deploy', 'publish', 'wydani', 'wdroż', 'wdroz', 'opublikuj', 'publikacj']],
  ['docs', ['docs', 'documentation', 'readme', 'dokumentacj']],
  ['design', ['design', 'css', 'layout', 'colour', 'color', 'button', 'wygląd', 'wyglad', 'kolor', 'przycisk', 'ikon']],
  ['bug', ['bug', 'fix', 'broken', 'crash', 'błąd', 'błęd', 'blad', 'napraw', 'nie działa', 'nie dziala', 'popraw']],
  ['rush', ['quick', 'asap', 'hurry', 'szybk', 'pilne', 'na wczoraj']],
]

const PATTERNS = WORDS.map(
  ([topic, words]) => [topic, new RegExp(`(^|[^\\p{L}\\p{N}])(${words.join('|')})`, 'iu')] as const,
)

/** What a prompt is about, by the words in it. */
export function topicOfPrompt(text: string): Topic | undefined {
  return PATTERNS.find(([, pattern]) => pattern.test(text))?.[0]
}
