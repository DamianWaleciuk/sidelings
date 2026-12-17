/** What the pet's own words took in one day, over all sessions. */
export type Tally = { remarks: number; input: number; output: number }
export type Days = Readonly<Record<string, Tally>>

export const NOTHING: Tally = { remarks: 0, input: 0, output: 0 }

/** Dollars a token: Claude Haiku 5.5, prompts up to 100,000 tokens, as listed in December 2026. */
const INPUT_PRICE = 0.1 / 1_000_000
const OUTPUT_PRICE = 0.5 / 1_000_000

/**
 * One remark, until enough of the person's own have been counted: the mean of 470 real ones, measured on
 * 16 and 17 December 2026. Haiku at times thinks out of sight, which no `maxTokens` holds, so far more
 * comes out than the three lines.
 */
const ESTIMATE: Tally = { remarks: 1, input: 1_460, output: 720 }
const ENOUGH_REMARKS = 20
const KEPT_DAYS = 31

const MINUTE = 60_000

/** The least time between two remarks nobody asked for: the emptier the bowl, the longer. */
export function paceOf(tokens: number): number {
  if (tokens >= 50_000) return MINUTE
  return tokens >= 10_000 ? 3 * MINUTE : 10 * MINUTE
}

/** The local day as `2026-01-31`, which also sorts by time. */
export function dayOf(now: number): string {
  const date = new Date(now)
  const two = (part: number) => String(part).padStart(2, '0')
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`
}

export const add = (a: Tally, b: Tally): Tally => ({ remarks: a.remarks + b.remarks, input: a.input + b.input, output: a.output + b.output })

/** The days with `more` added to one of them, less those too old to keep. */
export function addToDay(days: Days, day: string, more: Tally): Days {
  const all = Object.entries({ ...days, [day]: add(days[day] ?? NOTHING, more) }).sort(([a], [b]) => a.localeCompare(b))
  return Object.fromEntries(all.slice(-KEPT_DAYS))
}

export const totalOf = (days: Days): Tally => Object.values(days).reduce(add, NOTHING)
export const dollarsOf = ({ input, output }: Tally): number => input * INPUT_PRICE + output * OUTPUT_PRICE

/** What `tokens` come to in remarks and dollars, going by the remarks so far or, with too few, by what was measured. */
export function worthOf(tokens: number, days: Days): { remarks: number; dollars: number } {
  const total = totalOf(days)
  const basis = total.remarks >= ENOUGH_REMARKS ? total : ESTIMATE
  const share = tokens / (basis.input + basis.output)
  return { remarks: Math.floor(share * basis.remarks), dollars: share * dollarsOf(basis) }
}

export const showDollars = (dollars: number): string => `$${dollars.toFixed(dollars > 0 && dollars < 0.01 ? 4 : 2)}`
