import type { Elements, RenderElement } from 'claude-code'

import { dayOf, msOf } from '../../day'
import type { Bowl } from '../../food/bowl'
import { EXP_PER_LEVEL } from '../../exp-rules'
import { NOTHING as NOT_EATEN, dollarsOf, showDollars, totalOf, worthOf } from '../../food/costs'
import type { Tally } from '../../food/costs'
import { tellFacts } from '../../pet/nature'
import type { Use } from '../../profile/log'
import { summarize } from '../../profile/use'
import { columnsOf, wrap } from '../../text-width'
import type { Wording } from '../../words'
import { CARD, PROFILE, cardStyles, profileStyles } from '../styles/panes'
import type { Spacing } from '../styles/panes'
import { LOOKS } from '../styles/theme'
import { frameWidthOf } from './card'
import type { CardArt, Details } from './card'

export const PROFILE_PANE = 'profile'

type Parts = Pick<Elements['terminal'], 'Box' | 'Text' | 'Button'>

export type ProfileDetails = {
  /** Its name, which at the top is no number, and the EXP towards the next. */
  level: { name: string; exp: number }
  /** A period in each row. */
  table: ReadonlyArray<readonly [name: string, tokens: string, messages: string]>
  facts: Details['facts']
  /** What is in the bowl and what the pet has eaten, each in a row. */
  eaten: ReadonlyArray<readonly [name: string, tokens: string, remarks: string, cost: string]>
}

export type ProfileProps = {
  words: Wording
  details: ProfileDetails
  /** Of the frame and the title: that of the pet. */
  colour: string
  /** Whether there is none yet, so that the numbers are alone. */
  hasNoPet?: boolean
  art: Pick<CardArt, 'facts' | 'factsWidth' | 'stats' | 'besideBar' | 'portrait' | 'size' | 'isFrameAround'>
  columns: number
  /** The window to fill, where there is one. */
  rows?: number
  /** The rows there are for all of the card, where it cannot be as high as it likes. */
  limit?: number
  /** Between its parts, where there are the rows. */
  spacing: Spacing
  settings: () => Promise<unknown>
  close: () => Promise<unknown>
}

/** Stands for what there is no data for. */
const NOTHING = '–'

/** Two things in one value, where a narrow window breaks it between them and not inside. */
const both = (one: string, other: string) => [one, other].map(part => part.replaceAll(' ', '\u00a0')).join(' · ')

const MINUTE = 60_000

/** The bowl, with what it is worth, and what was eaten today and in all the days there are. */
function eatenOf({ tokens, days }: Bowl, now: number, words: Wording): ProfileDetails['eaten'] {
  const row = (name: string, { input, output, remarks }: Tally, dollars: number) =>
    [name, input + output === 0 ? NOTHING : words.shortCount(input + output), remarks === 0 ? NOTHING : words.shortCount(remarks), dollars === 0 ? NOTHING : showDollars(dollars)] as const
  const eaten = (name: string, tally: Tally) => row(name, tally, dollarsOf(tally))
  const { remarks, dollars } = worthOf(tokens, days)
  return [row(words.bowl, { input: tokens, output: 0, remarks }, dollars), eaten(words.today, days[dayOf(now)] ?? NOT_EATEN), eaten(words.lastDays, totalOf(days))]
}

/** What the person has done with Claude, in words; `pets` are those that are still there, with their time, and `owned` how many the person has. */
export function profileOf(use: Use, pets: ReadonlyArray<{ name: string; ms: number }>, owned: number, bowl: Bowl, now: number, words: Wording, { level, exp, isTop }: { level: number; exp: number; isTop: boolean }): ProfileDetails {
  const { periods, you } = words
  const { week, month, lastMonth, best, streak } = summarize(use.days, now)
  const pet = pets.reduce<(typeof pets)[number] | undefined>((most, one) => (one.ms > (most?.ms ?? 0) ? one : most), undefined)
  const tell = (amount: number) => (amount === 0 ? NOTHING : words.shortCount(amount))
  const row = (name: string, { tokens, messages }: typeof week) => [name, tell(tokens), tell(messages)] as const
  return {
    level: { name: isTop ? words.topLevel : words.level(words.count(level)), exp: Math.floor(exp) },
    table: [row(periods.week, week), row(periods.month, month), row(periods.lastMonth, lastMonth)],
    facts: [
      [you.pet, pet === undefined ? NOTHING : both(pet.name, pet.ms < MINUTE ? NOTHING : words.span(pet.ms))],
      [you.pets, words.count(owned)],
      [you.streak, streak.record === 0 ? NOTHING : both(words.days(streak.now), words.record(words.days(streak.record)))],
      [you.best, best === undefined ? NOTHING : both(words.day(msOf(best.day)), words.tokens(words.shortCount(best.tokens)))],
      [you.work, month.ms < MINUTE ? NOTHING : words.thisMonth(words.span(month.ms))],
      [you.since, use.since === undefined ? NOTHING : words.day(use.since)],
    ],
    eaten: eatenOf(bowl, now, words),
  }
}

const expOf = ({ exp }: ProfileDetails['level'], { count }: Wording) => `${count(exp)} / ${count(EXP_PER_LEVEL)} EXP`

/** The same as plain lines, for where the card has no room. */
export function tellProfile({ level, table, facts, eaten }: ProfileDetails, words: Wording): string[] {
  const periods = table.map(([name, tokens, messages]) => [name, words.usedInWords(tokens, messages)] as const)
  const meals = eaten.map(([name, ...amounts]) => [name, words.eatenInWords(...amounts)] as const)
  return tellFacts([[level.name, expOf(level, words)], ...periods, ...facts, ...meals])
}

/** A table: the names of its amounts, and under them a name and its amounts in each row. */
type Rows = ReadonlyArray<readonly [name: string, ...amounts: string[]]>

const widthOf = (rows: Rows, column: number) => Math.max(...rows.map(row => columnsOf(row[column] ?? '')))
/** How wide a table is with the least between its columns. */
const tableWidth = (rows: Rows) => (rows[0] ?? []).reduce((sum, _, column) => sum + widthOf(rows, column) + (column === 0 ? 0 : PROFILE.tableGap), 0)

function drawTable({ Box, Text }: Omit<Parts, 'Button'>, id: string, rows: Rows, columns: number): RenderElement {
  return (
    <Box key={id} {...profileStyles.part} width={columns}>
      {rows.map(([name, ...amounts], row) => {
        const look = row === 0 ? LOOKS.faint : {}
        return (
          <Box key={`${id}-${row}`} {...profileStyles.row} width={columns}>
            <Box key={`${id}-${row}-0`} {...profileStyles.name} width={widthOf(rows, 0)}>
              <Text {...LOOKS.faint}>{name}</Text>
            </Box>
            {amounts.map((amount, index) => (
              <Box key={`${id}-${row}-${index + 1}`} {...profileStyles.amount} width={widthOf(rows, index + 1)}>
                <Text {...look}>{amount}</Text>
              </Box>
            ))}
          </Box>
        )
      })}
    </Box>
  )
}

/** How many lines the facts take; their hard blanks break none. */
const linesOf = (facts: ProfileDetails['facts'], columns: number) =>
  facts.reduce((sum, [, value]) => sum + wrap(value.replace(/[\u00a0\u202f]/g, '_'), columns).length, 0)

type Plan = {
  /** Whether the pet stands beside the words, and not over them. */
  isSplit: boolean
  /** The columns of the words: of the tables, and of the facts between them. */
  block: number
  /** What there is for the pet, and how large it is there, or not at all where it would take the room of the words. */
  room: { columns: number; rows: number }
  pet: { columns: number; rows: number } | undefined
  /** The empty lines between the parts. */
  parts: number
}

/** Shares out the room inside the frame. Where it is short the pet gets smaller, then the empty lines go, then the pet. */
function planIn(inside: number, limit: number, tables: readonly Rows[], { facts }: ProfileDetails, { art, spacing, hasNoPet = false }: Pick<ProfileProps, 'art' | 'spacing' | 'hasNoPet'>): Plan {
  const block = Math.min(inside, Math.max(...tables.map(tableWidth), art.factsWidth(facts)))
  // With no rows to grow into; the panel, which has as many as it likes, goes by the columns alone.
  const smallestIn = (columns: number) => art.size(columns, 0, facts, block)
  const beside = inside - block - CARD.gap
  const isSplit = !hasNoPet && beside >= PROFILE.petColumns && smallestIn(beside).columns <= beside
  const columns = isSplit ? beside : inside
  const smallest = smallestIn(columns)
  const wordRows = tables.reduce((sum, table) => sum + table.length, 0) + linesOf(facts, block - art.besideBar.left)
  // What the rest leaves for the pet, and for the words beside it, with this much between the parts.
  const left = (parts: number) => limit - PROFILE.otherRows - PROFILE.partGaps * parts - (isSplit ? 0 : wordRows + (PROFILE.wordGaps + 1) * parts)
  const hasPet = !hasNoPet && smallest.columns <= columns && smallest.rows <= left(0)
  const needed = Math.max(isSplit ? wordRows + PROFILE.wordGaps * spacing.parts : 0, hasPet ? smallest.rows : 0)
  const parts = left(spacing.parts) >= needed ? spacing.parts : 0
  const room = { columns: Math.min(columns, PROFILE.petScale * smallest.columns), rows: Math.min(left(parts), PROFILE.petScale * smallest.rows) }
  return { isSplit, block, room, pet: hasPet ? art.size(room.columns, room.rows, facts, block) : undefined, parts }
}

/** The person as a card of their own over the whole window: the level on top, and under it the pet on one side and the numbers on the other. */
export function drawProfile({ Box, Text, Button }: Parts, { words, details, colour, hasNoPet, art, columns, rows, limit = Infinity, spacing, settings, close }: ProfileProps): RenderElement {
  const { facts } = details
  const inside = Math.max(1, columns - CARD.edges)
  const table: Rows = [['', words.used.tokens, words.used.messages], ...details.table]
  const eaten: Rows = [['', words.eaten.tokens, words.eaten.remarks, words.eaten.cost], ...details.eaten]
  const { isSplit, block, room, pet, parts } = planIn(inside, limit, [table, eaten], details, { art, spacing, hasNoPet })
  const portrait = pet && (
    <Box key="portrait" {...cardStyles.portrait} width={pet.columns}>
      {art.portrait(room.columns, room.rows, facts, block)}
    </Box>
  )
  // As much room between the two as at their sides.
  const gap = Math.max(CARD.gap, Math.floor((inside - block - (pet?.columns ?? 0)) / 3))
  const level = { name: details.level.name, percent: Math.floor((100 * details.level.exp) / EXP_PER_LEVEL) }
  const exp = expOf(details.level, words)
  const { left, right } = art.besideBar
  const bar = inside - left - right
  // Under the bar, or where that is shorter than the words, or is none at all, across the frame.
  const expPlace = bar >= columnsOf(exp) ? { marginLeft: left, width: bar } : { width: inside }
  return (
    <Box {...cardStyles.pane} width={columns} minHeight={rows} rowGap={parts}>
      <Box key="frame" {...cardStyles.frame} width={frameWidthOf(columns, art)} borderColor={colour} rowGap={parts}>
        <Box {...cardStyles.heading}>
          <Text {...LOOKS.title} color={colour}>{words.profileTitle}</Text>
        </Box>
        <Box {...profileStyles.part}>
          {art.stats([level], inside, spacing)}
          <Box {...profileStyles.underBar} {...expPlace}>
            <Text {...LOOKS.faint}>{exp}</Text>
          </Box>
        </Box>
        <Box {...profileStyles.body} minHeight={rows === undefined ? undefined : Math.max(0, rows - PROFILE.otherRows - PROFILE.partGaps * parts)}>
          <Box {...(isSplit ? profileStyles.split : profileStyles.stacked)} {...(isSplit ? { columnGap: gap } : { rowGap: parts })}>
            {portrait}
            <Box key="words" {...profileStyles.part} width={block} rowGap={parts}>
              {drawTable({ Box, Text }, 'used', table, block)}
              <Box key="facts" {...profileStyles.part} width={block}>
                {art.facts(facts, block)}
              </Box>
              {drawTable({ Box, Text }, 'eaten', eaten, block)}
            </Box>
          </Box>
        </Box>
      </Box>
      <Box {...cardStyles.buttons}>
        <Button key="profile-settings" hotkey="s" label={words.settings} onPress={settings} />
        <Button key="close" hotkey="c" role="dismiss" label={words.close} onPress={close} />
      </Box>
    </Box>
  )
}
