/** Renders a creature as the mod draws it: npm run preview -- <id>. Writes .preview/<id>.png and <id>.gif. */
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import gifenc from 'gifenc'
import { PNG } from 'pngjs'

import { stepAt } from '../src/creatures/model/animation'
import { EMPTY } from '../src/creatures/model/creature'
import type { Animation, Creature, Grid } from '../src/creatures/model/creature'
import { CELL_HEIGHT, CELL_WIDTH, DOT_BITS, BRAILLE_BASE, paint } from '../src/creatures/model/paint'
import { CREATURES } from '../src/creatures/catalog'

const DOT = 8
const GAP = 4
const FRAME_MS = 80
const LENGTH_MS = 9_000
const BACKGROUND = '#1e1e26'
const TEXT = '#f0f0f5'

type Picture = { width: number; height: number; data: Uint8Array }

const rgb = (color: string) => [1, 3, 5].map(at => parseInt((color === 'text' ? TEXT : color).slice(at, at + 2), 16))

/** Draws grids side by side from the characters the mod would print, cell colours included. */
function draw({ width, height, palette }: Creature, grids: readonly Grid[]): Picture {
  const picture = {
    width: (grids.length * (width + GAP) + GAP) * DOT,
    height: (height + 2) * DOT,
  }
  const data = new Uint8Array(picture.width * picture.height * 4)
  const put = (px: number, py: number, color: readonly number[]) => data.set([...color, 255], (py * picture.width + px) * 4)

  const background = rgb(BACKGROUND)
  for (let at = 0; at < data.length; at += 4) data.set([...background, 255], at)

  grids.forEach((grid, index) =>
    paint(grid, palette).forEach((runs, line) => {
      let column = 0
      for (const { text, color } of runs) {
        for (const character of text) {
          const bits = color === undefined ? 0 : character.charCodeAt(0) - BRAILLE_BASE
          DOT_BITS.forEach((row, dy) =>
            row.forEach((bit, dx) => {
              if ((bits & bit) === 0 || color === undefined) return
              const left = (GAP + index * (width + GAP) + column * CELL_WIDTH + dx) * DOT
              const top = (1 + line * CELL_HEIGHT + dy) * DOT
              for (let y = 1; y < DOT - 1; y += 1) for (let x = 1; x < DOT - 1; x += 1) put(left + x, top + y, rgb(color))
            }),
          )
          column += 1
        }
      }
    }),
  )
  return { ...picture, data }
}

function gridAt(animation: Animation, ms: number): Grid {
  let left = ms
  for (let index = 0; ; index += 1) {
    const step = stepAt(animation, index)
    if (left < step.ms) return step.grid
    left -= step.ms
  }
}

/** Characters where an eye or a tear meets another colour: one of the two is drawn in the wrong one. */
function clashesIn(animations: Creature['animations']): string[] {
  const found = new Set<string>()
  for (const [mood, animation] of Object.entries(animations)) {
    animation.forEach(({ grid }, step) => {
      for (let y = 0; y < grid.length; y += CELL_HEIGHT) {
        for (let x = 0; x < (grid[y]?.length ?? 0); x += CELL_WIDTH) {
          const keys = new Set(grid.slice(y, y + CELL_HEIGHT).flatMap(row => [...row.slice(x, x + CELL_WIDTH)]))
          keys.delete(EMPTY)
          if (keys.size > 1 && (keys.has('E') || keys.has('T'))) found.add(`${mood} ${step}: ${[...keys].join('+')} at dot ${x},${y}`)
        }
      }
    })
  }
  return [...found]
}

const id = process.argv[2] ?? ''
const creature = CREATURES[id]
if (!creature) throw new Error(`No creature "${id}". There are: ${Object.keys(CREATURES).join(', ')}`)

const folder = join(import.meta.dirname, '..', '.preview')
mkdirSync(folder, { recursive: true })
const animations = Object.values(creature.animations)

const poses = [...new Map(animations.flat().map(({ grid }) => [grid.join(), grid])).values()]
const sheet = draw(creature, poses)
const png = new PNG({ width: sheet.width, height: sheet.height })
png.data.set(sheet.data)
writeFileSync(join(folder, `${id}.png`), PNG.sync.write(png))

const { GIFEncoder, quantize, applyPalette } = gifenc
const gif = GIFEncoder()
for (let ms = 0; ms < LENGTH_MS; ms += FRAME_MS) {
  const { width, height, data } = draw(creature, animations.map(animation => gridAt(animation, ms)))
  const palette = quantize(data, 16)
  gif.writeFrame(applyPalette(data, palette), width, height, { palette, delay: FRAME_MS })
}
gif.finish()
writeFileSync(join(folder, `${id}.gif`), gif.bytes())

console.log(`.preview/${id}.png: ${poses.length} poses; .preview/${id}.gif: ${Object.keys(creature.animations).join(', ')}`)
for (const clash of clashesIn(creature.animations)) console.log(`colour clash, ${clash}`)
