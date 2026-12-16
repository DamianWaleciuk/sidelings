import type { Topic } from '../../creatures/model/personality'
import { topicOfCommand } from './command'
import { topicOfPrompt } from './prompt'

/** Something worth a joke, with the details its lines may hold. */
export type Noticed = { topic: Topic; details?: Readonly<Record<string, string>> }

/** The work as a model may be told of it: the start of the last prompt, what happened since, oldest first, and the start of what the assistant answered. */
export type Work = { prompt?: string; answer?: string; events: readonly string[] }

export type ToolRun = { command?: string; file?: string; isError: boolean }

export type Watcher = {
  sawPrompt: (text: string, hour: number) => Noticed | undefined
  sawTool: (run: ToolRun) => Noticed | undefined
  sawTurnEnd: (durationMs: number, answer: string) => Noticed | undefined
  work: () => Work
}

const STREAK = 3
const SAME_FILE = 4
const LONG_TURN_MINUTES = 5
const MAX_FILE_NAME = 24
const MAX_PROMPT = 600
const MAX_ANSWER = 600
const MAX_EVENTS = 6

/** Topics of the work in words; the rest say enough by their names. */
const EVENTS: Partial<Record<Topic, string>> = { testsFailed: 'the tests failed', commit: 'made a commit', push: 'pushed the code', install: 'installed packages' }

const isLate = (hour: number) => hour >= 23 || hour < 5
const nameOf = (path: string) => path.split(/[\\/]/).at(-1) ?? path

/** An answer without its blocks of code, which may hold commands, output and what is in files. */
const withoutCode = (answer: string) => answer.replace(/^[ \t]*(```|~~~)[\s\S]*?(^[ \t]*\1.*$|$(?![\s\S]))/gm, '').trim()

/**
 * Follows one session's work in memory and says what stands out. Nothing it
 * sees is stored, and only `work` may be sent, to the model of the session.
 */
export function createWatcher(): Watcher {
  let errors = 0
  const edits = new Map<string, number>()
  let prompt: string | undefined
  let answer: string | undefined
  let events: string[] = []

  const note = (event: string) => {
    if (events.at(-1) !== event) events = [...events, event].slice(-MAX_EVENTS)
  }

  return {
    sawPrompt(text, hour) {
      prompt = text.slice(0, MAX_PROMPT)
      answer = undefined
      events = isLate(hour) ? ['it is late at night'] : []
      const topic = topicOfPrompt(text) ?? (isLate(hour) ? 'lateNight' : undefined)
      return topic && { topic }
    },

    sawTool({ command, file, isError }): Noticed | undefined {
      const done = command === undefined ? undefined : topicOfCommand(command, isError)
      errors = isError ? errors + 1 : 0
      if (isError) note((done && EVENTS[done]) ?? 'a step failed')
      if (errors > 0 && errors % STREAK === 0) {
        note(`${errors} errors in a row`)
        return { topic: 'errorStreak', details: { count: String(errors) } }
      }

      if (file !== undefined && !isError) {
        const count = (edits.get(file) ?? 0) + 1
        edits.set(file, count)
        const name = nameOf(file)
        note(count === 1 ? `edited ${name}` : `edited ${name}, time ${count}`)
        if (count % SAME_FILE === 0 && name.length <= MAX_FILE_NAME) {
          return { topic: 'sameFile', details: { file: name, count: String(count) } }
        }
      }

      if (done !== undefined && !isError) note(EVENTS[done] ?? done)
      return done && { topic: done }
    },

    sawTurnEnd(durationMs, text) {
      answer = withoutCode(text).slice(0, MAX_ANSWER) || undefined
      const minutes = Math.floor(durationMs / 60_000)
      if (minutes < LONG_TURN_MINUTES) return undefined
      note(`that took ${minutes} minutes`)
      return { topic: 'longTurn', details: { minutes: String(minutes) } }
    },

    work: () => ({ prompt, answer, events }),
  }
}
