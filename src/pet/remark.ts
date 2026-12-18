import type { EngineInterface } from 'claude-code'

import { BITE, finishBite, takeBite } from '../food/bowl'
import { buildQuestion, readReply } from './question'
import type { Question } from './question'

const MODEL = 'haiku'
/** A later remark would be about something already gone. Haiku at times thinks for more than 8 s, and a request cut short is paid for with nothing said. */
const TIMEOUT_MS = 20_000
/** Room for three lines, of which the best is said, in the languages that take the most. */
const MAX_TOKENS = 250

/**
 * Asks the model for a line in the pet's own words, paid from the bowl: null
 * where it would rather keep quiet or has nothing to eat, undefined where there
 * is no answer and a written line should do. It is none of those `said`, which
 * may be more than the question tells of. Where it `isWanted` no more, which is
 * looked at last, nothing is asked or paid for, and there is no answer. `paid` is
 * called once an answer has been eaten for.
 */
export async function thinkOfLine($: EngineInterface, question: Question, { said, isWanted, paid }: { said: readonly string[]; isWanted: () => Promise<boolean>; paid?: () => Promise<unknown> }): Promise<string | null | undefined> {
  if (!(await takeBite($))) return null
  try {
    if (!(await isWanted())) {
      await finishBite($)
      return undefined
    }
    const reply = await $.model.complete({ model: MODEL, ...buildQuestion(question), effort: 'low', maxTokens: MAX_TOKENS, timeoutMs: TIMEOUT_MS })
    const { input_tokens, cache_read_input_tokens, cache_creation_input_tokens, output_tokens } = reply.usage
    const input = input_tokens + cache_read_input_tokens + cache_creation_input_tokens
    if (reply.isAnswered) {
      await finishBite($, { remarks: 1, input, output: output_tokens })
      await paid?.()
      return readReply(reply.text, said)
    }
    // A request cut short tells no usage but may have been paid for, so the whole bite counts.
    const isCut = reply.reason === 'aborted'
    await finishBite($, { remarks: 0, input: isCut ? Math.max(BITE, input) : input, output: output_tokens })
  } catch {
    // The request was refused: the model may be blocked by an organization.
    await finishBite($)
  }
  return undefined
}
