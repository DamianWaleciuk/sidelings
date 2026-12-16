import type { Topic } from '../../creatures/model/personality'

const COMMIT = /\bgit\b[^|;&]*\scommit\b/
const PUSH = /\bgit\b[^|;&]*\spush\b/
const INSTALL = /\b(npm (i|install|ci|add)|pnpm (i|install|add)|yarn add|bun (i|install|add)|pip3? install|cargo add|flutter pub (get|add))\b/
const TEST = /\b(npm (run )?test|npx (vitest|jest)|vitest|jest|pytest|(flutter|dart|cargo|go|bun|dotnet|plugin) test)\b/

/**
 * What a shell command was about. Passing tests are left out on purpose: a
 * command piped into another exits cleanly even when its tests failed.
 */
export function topicOfCommand(command: string, isError: boolean): Topic | undefined {
  if (isError) return TEST.test(command) ? 'testsFailed' : undefined
  if (PUSH.test(command)) return 'push'
  if (COMMIT.test(command)) return 'commit'
  return INSTALL.test(command) ? 'install' : undefined
}
