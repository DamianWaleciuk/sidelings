/** Pictures that stand for the mod outside of the README: its icon, and the one a link to the repository is shown with. */
import { CREATURES } from '../../src/creatures/catalog'
import { EMPTY } from '../../src/creatures/model/creature'
import { escape } from './elements'
import { THEME } from './style'

type Still = { /** Where it is written, from the root. */ path: string; width: number; height: number; html: string }

const FACE = 'axolotl'
/** How much of its place a dot fills, as in the terminal. */
const DOT = 0.8

/** The sizes are half of those of the files, as pictures are taken at twice their size (`DENSITY`). */
const ICON = { width: 512, height: 512 } as const
const SOCIAL = { width: 640, height: 320 } as const

/** The pictures by name, as `npm run media -- <name>` takes it. */
export const STILLS: Readonly<Record<string, () => Still>> = {
  icon: () => ({ path: '.claude-plugin/icon.png', ...ICON, html: `<div class="icon">${drawFace()}</div>` }),
  social: () => ({
    path: 'media/social.png',
    ...SOCIAL,
    html: `<div class="social"><div><h1>Sidelings</h1><p>A small companion for Claude Code.<br>${Object.keys(CREATURES).length} creatures to hatch beside your prompt.<br>They judge your code. And your prompts.</p></div><div class="speaker"><q>${escape(greeting())}</q>${drawFace()}</div></div>`,
  }),
}

function face() {
  const creature = CREATURES[FACE]
  if (creature === undefined) throw new Error(`No creature "${FACE}"`)
  return creature
}

/** The last step of its big scene, in which it beams. Larger than a terminal draws it, so dot by dot. */
function drawFace(): string {
  const { animations, palette } = face()
  const grid = animations.special.at(-1)?.grid ?? []
  const dots = grid.flatMap((row, y) => [...row].map((key, x) => ({ x, y, key }))).filter(({ key }) => key !== EMPTY)
  const [xs, ys] = [dots.map(({ x }) => x), dots.map(({ y }) => y)]
  const [left, top] = [Math.min(...xs), Math.min(...ys)]
  const size = `${Math.max(...xs) - left + DOT} ${Math.max(...ys) - top + DOT}`
  const squares = dots.map(({ x, y, key }) => {
    const colour = palette[key] ?? 'text'
    return `<rect x="${x}" y="${y}" width="${DOT}" height="${DOT}" fill="${THEME[colour] ?? colour}"/>`
  })
  return `<svg class="face" viewBox="${left} ${top} ${size}">${squares.join('')}</svg>`
}

const greeting = (): string => face().lines.en.hello[0] ?? ''
