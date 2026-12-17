import { dayOf, msOf } from '../day'

/** What one day of using Claude came to, over all sessions. `tokens` are those put in the bowl, less those taken back: never those of Claude. */
export type DayOfUse = { messages: number; tokens: number; ms: number }
export type DaysOfUse = Readonly<Record<string, DayOfUse>>

export const NO_USE: DayOfUse = { messages: 0, tokens: 0, ms: 0 }

export type Summary = {
  week: DayOfUse
  month: DayOfUse
  lastMonth: DayOfUse
  best?: { day: string; tokens: number }
  streak: { now: number; record: number }
}

const add = (a: DayOfUse, b: DayOfUse): DayOfUse => ({
  messages: a.messages + b.messages,
  tokens: a.tokens + b.tokens,
  ms: a.ms + b.ms,
})

/** The days with `more` added to one of them. Old days stay: the record of a streak needs them all. */
export function addUse(days: DaysOfUse, day: string, more: DayOfUse): DaysOfUse {
  return { ...days, [day]: add(days[day] ?? NO_USE, more) }
}

/** Takes tokens off the latest days that have any, none below zero; what there is not to take is lost. */
export function takeFed(days: DaysOfUse, tokens: number): DaysOfUse {
  let left = tokens
  const taken: Record<string, DayOfUse> = { ...days }
  for (const day of Object.keys(days).sort().reverse()) {
    const one = days[day]
    if (left <= 0 || one === undefined || one.tokens <= 0) continue
    const off = Math.min(left, one.tokens)
    taken[day] = { ...one, tokens: one.tokens - off }
    left -= off
  }
  return taken
}

/** The day `n` days from `day`, by the calendar and not by 24 h, which a change of the clocks breaks. */
function shiftDay(day: string, n: number): string {
  const date = new Date(msOf(day))
  return dayOf(new Date(date.getFullYear(), date.getMonth(), date.getDate() + n).getTime())
}

const sumDays = (days: DaysOfUse, from: string, before?: string): DayOfUse =>
  Object.entries(days)
    .filter(([day]) => day >= from && (before === undefined || day < before))
    .reduce((sum, [, one]) => add(sum, one), NO_USE)

function streakOf(days: DaysOfUse, today: string): Summary['streak'] {
  const active = Object.keys(days).filter((day) => (days[day]?.messages ?? 0) > 0).sort()
  let record = 0
  let run = 0
  active.forEach((day, i) => {
    run = i > 0 && active[i - 1] === shiftDay(day, -1) ? run + 1 : 1
    record = Math.max(record, run)
  })
  // Today may still be empty: the streak is over only when a whole day has passed without a message.
  const set = new Set(active)
  let day = set.has(today) ? today : shiftDay(today, -1)
  let now = 0
  while (set.has(day)) {
    now += 1
    day = shiftDay(day, -1)
  }
  return { now, record }
}

export function summarize(days: DaysOfUse, now: number): Summary {
  const date = new Date(now)
  const [year, month, dayOfMonth] = [date.getFullYear(), date.getMonth(), date.getDate()]
  const monday = dayOf(new Date(year, month, dayOfMonth - ((date.getDay() + 6) % 7)).getTime())
  const thisMonth = dayOf(new Date(year, month, 1).getTime())
  const lastMonth = dayOf(new Date(year, month - 1, 1).getTime())
  const top = Object.entries(days).reduce<{ day: string; tokens: number } | undefined>(
    (best, [day, one]) => (one.tokens > (best?.tokens ?? 0) ? { day, tokens: one.tokens } : best),
    undefined,
  )
  return {
    week: sumDays(days, monday),
    month: sumDays(days, thisMonth),
    lastMonth: sumDays(days, lastMonth, thisMonth),
    best: top,
    streak: streakOf(days, dayOf(now)),
  }
}
