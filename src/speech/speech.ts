import { atom, read, update } from 'claude-code'
import type { EngineInterface, Timer } from 'claude-code'

import type { Bubble } from '../../types'
import { PET } from '../creatures/current'
import { PERSONALITIES } from '../personalities'
import type { Occasion } from '../personalities/personality'
import { loadSettings } from '../settings/settings'
import { pickLine } from './pick'

const BUBBLE_MS = 8_000
/** Unasked, the pet speaks at most this often. */
const QUIET_MS = 60_000

const bubble = atom({ plugin: 'sidelings', key: 'bubble' } as const, null as Bubble | null)

let closing: Timer | undefined
let lastLine: string | undefined
let spokeAt: number | undefined

/** The open bubble, or null; read while drawing, it redraws on a change. */
export async function currentBubble($: EngineInterface): Promise<Bubble | null> {
  return read($, bubble)
}

/** Closes the bubble; given an `id`, only if that bubble is still the one open. */
export async function hush($: EngineInterface, id?: number): Promise<void> {
  await update($, bubble, open => (id === undefined || open?.id === id ? null : open))
}

/** Says a line for the occasion, unless muted or, when nobody asked, too soon after the last one. */
export async function say($: EngineInterface, occasion: Occasion, { isAsked = false } = {}): Promise<void> {
  const now = await $.clock.now()
  if (!isAsked && spokeAt !== undefined && now - spokeAt < QUIET_MS) return

  const { language, isMuted } = await loadSettings($)
  if (isMuted) return

  const text = pickLine(PERSONALITIES[PET.personality][language][occasion], lastLine, Math.random())
  if (text === undefined) return

  lastLine = text
  spokeAt = now
  closing?.cancel()
  await update($, bubble, () => ({ text, id: now }))
  closing = $.clock.after(BUBBLE_MS, () => void hush($, now))
}
