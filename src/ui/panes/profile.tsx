import type { Elements, RenderElement } from 'claude-code'

import { msOf } from '../../day'
import { tellFacts } from '../../pet/nature'
import { LEVEL } from '../../profile/level'
import type { Use } from '../../profile/log'
import { summarize } from '../../profile/use'
import { columnsOf, wrap } from '../../text-width'
import type { Wording } from '../../words'
import { CARD, PROFILE, cardStyles, profileStyles } from '../styles/panes'
import type { Spacing } from '../styles/panes'
import { LOOKS } from '../styles/theme'
import type { CardArt, Details } from './card'

export const PROFILE_PANE = 'profile'

type Parts = Pick<Elements['terminal'], 'Box' | 'Text' | 'Button'>

export type ProfileDetails = {
  /** A period in each row. */
  table: ReadonlyArray<readonly [name: string, tokens: string, messages: string]>
  facts: Details['facts']
}

export type ProfileProps = {
  words: Wording
  details: ProfileDetails
  /** Of the frame and the title: that of the pet. */
  colour: string
  art: Pick<CardArt, 'facts' | 'factsWidth' | 'stats' | 'besideBar' | 'portrait' | 'size'>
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

/** What the person has done with Claude, in words; `pets` are those that are still there, with their time, and `owned` how many the person has. */
export function profileOf(use: Use, pets: ReadonlyArray<{ name: string; ms: number }>, owned: number, now: number, words: Wording): ProfileDetails {
  const { periods, you } = words
  const { week, month, lastMonth, best, streak } = summarize(use.days, now)
  const pet = pets.reduce<(typeof pets)[number] | undefined>((most, one) => (one.ms > (most?.ms ?? 0) ? one : most), undefined)
  const tell = (amount: number) => (amount === 0 ? NOTHING : words.shortCount(amount))
  const row = (name: string, { tokens, messages }: typeof week) => [name, tell(tokens), tell(messages)] as const
  return {
    table: [row(periods.week, week), row(periods.month, month), row(periods.lastMonth, lastMonth)],
    facts: [
      [you.pet, pet === undefined ? NOTHING : both(pet.name, pet.ms < MINUTE ? NOTHING : words.span(pet.ms))],
      [you.pets, words.unlocked(words.count(owned))],
      [you.streak, streak.record === 0 ? NOTHING : both(words.days(streak.now), words.record(words.days(streak.record)))],
      [you.best, best === undefined ? NOTHING : both(words.day(msOf(best.day)), words.tokens(words.shortCount(best.tokens)))],
      [you.work, month.ms < MINUTE ? NOTHING : words.thisMonth(words.span(month.ms))],
      [you.since, use.since === undefined ? NOTHING : words.day(use.since)],
    ],
  }
}

const expOf = ({ count }: Wording) => `${count(LEVEL.exp)} / ${count(LEVEL.needed)} EXP`

/** The same as plain lines, for where the card has no room. */
export function tellProfile({ table, facts }: ProfileDetails, words: Wording): string[] {
  const periods = table.map(([name, tokens, messages]) => [name, words.usedInWords(tokens, messages)] as const)
  return tellFacts([[words.level(words.count(LEVEL.level)), expOf(words)], ...periods, ...facts])
}

type Rows = ReadonlyArray<readonly [name: string, tokens: string, messages: string]>

const widthOf = (rows: Rows, column: 0 | 1 | 2) => Math.max(...rows.map(row => columnsOf(row[column])))

/** What was used in each period, under the names of the amounts. */
function drawTable({ Box, Text }: Omit<Parts, 'Button'>, rows: Rows, columns: number): RenderElement {
  return (
    <Box key="used" {...profileStyles.part} width={columns}>
      {rows.map(([name, tokens, messages], row) => {
        const look = row === 0 ? LOOKS.faint : {}
        return (
          <Box key={`used-${row}`} {...profileStyles.row} width={columns}>
            <Box key={`used-${row}-0`} {...profileStyles.name} width={widthOf(rows, 0)}>
              <Text {...LOOKS.faint}>{name}</Text>
            </Box>
            <Box key={`used-${row}-1`} {...profileStyles.amount} width={widthOf(rows, 1)}>
              <Text {...look}>{tokens}</Text>
            </Box>
            <Box key={`used-${row}-2`} {...profileStyles.amount} width={widthOf(rows, 2)}>
              <Text {...look}>{messages}</Text>
            </Box>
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
  /** Whether the pet stands between the table and the facts, and not under the one and over the other. */
  isWide: boolean
  /** The columns of the table, and of the facts. */
  block: number
  /** What there is for the pet, and how large it is there, or not at all where it would take the room of the words. */
  room: { columns: number; rows: number }
  pet: { columns: number; rows: number } | undefined
  /** The empty lines between the parts. */
  parts: number
  /** The rows nothing needs. */
  spare: number
}

/** Shares out the room inside the frame. Where it is short the pet gets smaller, then the empty lines go, then the pet. */
function planIn(inside: number, limit: number, table: Rows, { facts }: ProfileDetails, art: ProfileProps['art'], spacing: Spacing): Plan {
  const tableWidth = widthOf(table, 0) + widthOf(table, 1) + widthOf(table, 2) + 2 * PROFILE.tableGap
  const block = Math.min(inside, Math.max(tableWidth, art.factsWidth(facts)))
  // With no rows to grow into; the panel, which has as many as it likes, goes by the columns alone.
  const smallest = art.size(inside, 0, facts, block)
  const isWide = 2 * (block + CARD.gap) + smallest.columns <= inside
  const factRows = linesOf(facts, block - art.besideBar.left)
  const beside = isWide ? Math.max(table.length, factRows) : 0
  // What the rest leaves for the pet, and for the words beside it, with this much between the parts.
  const left = (parts: number) => limit - PROFILE.otherRows - PROFILE.partGaps * parts - (isWide ? 0 : table.length + factRows + parts)
  const hasPet = smallest.columns <= inside && smallest.rows <= left(0)
  const parts = left(spacing.parts) >= Math.max(beside, hasPet ? smallest.rows : 0) ? spacing.parts : 0
  const room = { columns: isWide ? inside - 2 * (block + CARD.gap) : inside, rows: left(parts) }
  const pet = hasPet ? art.size(room.columns, room.rows, facts, block) : undefined
  return { isWide, block, room, pet, parts, spare: Math.max(0, room.rows - Math.max(beside, pet?.rows ?? 0)) }
}

/** The person as a card of their own over the whole window: the level on top, and under it the pet in the middle of what was used and the facts. */
export function drawProfile({ Box, Text, Button }: Parts, { words, details, colour, art, columns, rows, limit = Infinity, spacing, settings, close }: ProfileProps): RenderElement {
  const { facts } = details
  const inside = Math.max(1, columns - CARD.edges)
  const table: Rows = [['', words.used.tokens, words.used.messages], ...details.table]
  const { isWide, block, room, pet, parts, spare } = planIn(inside, limit, table, details, art, spacing)
  // In a full window the rows left over go above, between and under the words, in whole ones. A third of them
  // above also puts a pet between its words in the middle of the frame, as the title and the level are over it.
  const isFull = rows !== undefined
  const above = isFull ? Math.ceil(spare / 3) : 0
  const between = isFull && !isWide ? Math.ceil((spare - above) / 2) : 0
  const portrait = pet && (
    <Box key="portrait" {...cardStyles.portrait} width={pet.columns}>
      {art.portrait(room.columns, room.rows, facts, block)}
    </Box>
  )
  // As wide as each other, so that the pet is in the middle whatever is on them.
  const side = Math.floor((inside - (pet ? pet.columns + 2 * CARD.gap : CARD.gap)) / 2)
  const used = drawTable({ Box, Text }, table, block)
  const about = (
    <Box key="facts" {...profileStyles.part} width={block}>
      {art.facts(facts, block)}
    </Box>
  )
  const level = { name: words.level(words.count(LEVEL.level)), percent: Math.floor((100 * LEVEL.exp) / LEVEL.needed) }
  const exp = expOf(words)
  const { left, right } = art.besideBar
  const bar = inside - left - right
  // Under the bar, or where that is shorter than the words, or is none at all, across the frame.
  const expPlace = bar >= columnsOf(exp) ? { marginLeft: left, width: bar } : { width: inside }
  return (
    <Box {...cardStyles.pane} width={columns} minHeight={rows} rowGap={parts}>
      <Box key="frame" {...cardStyles.frame} width={columns} borderColor={colour} rowGap={parts}>
        <Box {...cardStyles.heading}>
          <Text {...LOOKS.title} color={colour}>{words.profileTitle}</Text>
        </Box>
        <Box {...profileStyles.part}>
          {art.stats([level], inside, spacing)}
          <Box {...profileStyles.underBar} {...expPlace}>
            <Text {...LOOKS.faint}>{exp}</Text>
          </Box>
        </Box>
        <Box {...profileStyles.body} marginTop={above} minHeight={isFull ? Math.max(0, rows - PROFILE.otherRows - PROFILE.partGaps * parts - above) : undefined} rowGap={parts + between}>
          {isWide ? (
            <Box {...profileStyles.sides} width={inside}>
              <Box {...profileStyles.side} width={side}>{used}</Box>
              {portrait}
              <Box {...profileStyles.side} width={side}>{about}</Box>
            </Box>
          ) : (
            [
              <Box {...profileStyles.stacked}>
                {used}
                {portrait}
              </Box>,
              about,
            ]
          )}
        </Box>
      </Box>
      <Box {...cardStyles.buttons}>
        <Button key="profile-settings" hotkey="s" label={words.settings} onPress={settings} />
        <Button key="close" hotkey="c" role="dismiss" label={words.close} onPress={close} />
      </Box>
    </Box>
  )
}
