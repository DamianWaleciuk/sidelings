/**
 * Renders creatures as the mod draws them: npm run preview [-- <id>].
 * Writes .preview/<id>.png with every pose, <id>.gif with every animation, <id>-burst.gif with its joy and the burst behind it,
 * <id>-burst.png with each step of that, and <id>-food.png with its menu.
 * Without an id it does all of them and opens a page that shows them.
 */
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import gifenc from 'gifenc'
import { PNG } from 'pngjs'

import { BURST_HEIGHT } from '../src/click-rules'
import { stepAtTime } from '../src/creatures/model/animation'
import { DISH_SIZE, EMPTY } from '../src/creatures/model/creature'
import type { Animation, Creature, Grid, Palette, Rarity } from '../src/creatures/model/creature'
import { CELL_HEIGHT, CELL_WIDTH, DOT_BITS, BRAILLE_BASE, paint } from '../src/creatures/model/paint'
import { CREATURES } from '../src/creatures/catalog'
import { TIERS } from '../src/ui/styles/theme'
import { BACKGROUND, GAP, GIF, PAGE, POSES, TEXT } from './preview-style'

const LENGTH_MS = 9_000
/** A GIF counts time in hundredths of a second, and players slow down what is shorter than two. */
const MIN_FRAME_MS = 20

/** What a picture is drawn of. */
type Drawn = Pick<Creature, 'width' | 'height'> & { palette: Palette }
type Picture = { width: number; height: number; /** A number of a colour for each pixel. */ pixels: Uint8Array }

/** The colours of a creature's pictures; the background is the first. */
const coloursOf = ({ palette }: Drawn) => [...new Set([BACKGROUND, ...Object.values(palette)])]
const rgb = (color: string) => [1, 3, 5].map(at => parseInt((color === 'text' ? TEXT : color).slice(at, at + 2), 16))

/** Draws grids in rows from the characters the mod would print, cell colours included. */
function draw(creature: Drawn, grids: readonly Grid[], { dot, columns }: typeof GIF): Picture {
  const colours = coloursOf(creature)
  const tile = { width: creature.width + GAP, height: creature.height + GAP }
  const width = (Math.min(columns, grids.length) * tile.width + GAP) * dot
  const height = (Math.ceil(grids.length / columns) * tile.height + GAP) * dot
  const pixels = new Uint8Array(width * height)

  grids.forEach((grid, index) =>
    paint(grid, creature.palette).forEach((runs, line) => {
      let column = 0
      for (const { text, color } of runs) {
        for (const character of text) {
          const bits = color === undefined ? 0 : character.charCodeAt(0) - BRAILLE_BASE
          DOT_BITS.forEach((row, dy) =>
            row.forEach((bit, dx) => {
              if ((bits & bit) === 0 || color === undefined) return
              const left = (GAP + (index % columns) * tile.width + column * CELL_WIDTH + dx) * dot
              const top = (GAP + Math.floor(index / columns) * tile.height + line * CELL_HEIGHT + dy) * dot
              for (let y = top; y < top + dot - 1; y += 1) pixels.fill(colours.indexOf(color), y * width + left, y * width + left + dot - 1)
            }),
          )
          column += 1
        }
      }
    }),
  )
  return { width, height, pixels }
}

function toPng(creature: Drawn, { width, height, pixels }: Picture): Uint8Array {
  const colours = coloursOf(creature).map(rgb)
  const png = new PNG({ width, height })
  pixels.forEach((colour, at) => png.data.set([...(colours[colour] ?? []), 255], at * 4))
  return PNG.sync.write(png)
}

/** The dishes side by side. Each has colours of its own, so their keys are made different first. */
function drawMenu(menu: Creature['menu']): Uint8Array {
  const keyOf = (index: number, key: string) => (key === EMPTY ? EMPTY : String.fromCharCode(key.charCodeAt(0) + (index + 1) * 256))
  const palette = Object.fromEntries(menu.flatMap((dish, index) => Object.entries(dish.palette).map(([key, colour]) => [keyOf(index, key), colour])))
  const grids = menu.map(({ grid }, index) => grid.map(row => [...row].map(key => keyOf(index, key)).join('')))
  const drawn = { width: DISH_SIZE, height: DISH_SIZE, palette }
  return toPng(drawn, draw(drawn, grids, POSES))
}

/** A frame for each change of any of the animations, holding only the pixels that changed. */
function toGif(creature: Drawn, animations: readonly Animation[]): Uint8Array {
  const palette = coloursOf(creature).map(rgb)
  const unchanged = palette.length
  const gif = gifenc.GIFEncoder()

  const gridsAt = (ms: number) => animations.map(animation => stepAtTime(animation, ms).grid)
  let before: { grids: Grid[]; pixels?: Uint8Array } = { grids: [] }
  let frame: { pixels: Uint8Array; width: number; height: number; since: number } | undefined
  const write = (until: number) => {
    if (!frame) return
    const { pixels, width, height, since } = frame
    const isFirst = since === 0
    gif.writeFrame(pixels, width, height, {
      delay: until - since,
      ...(isFirst ? { palette: [...palette, [0, 0, 0]], repeat: 0 } : {}),
      transparent: !isFirst,
      transparentIndex: unchanged,
      dispose: 1,
    })
  }

  for (let ms = 0; ms < LENGTH_MS; ms += MIN_FRAME_MS) {
    const grids = gridsAt(ms)
    if (grids.every((grid, index) => grid === before.grids[index])) continue
    write(ms)
    const { pixels, width, height } = draw(creature, grids, GIF)
    const old = before.pixels
    frame = { pixels: old ? pixels.map((colour, at) => (colour === old[at] ? unchanged : colour)) : pixels, width, height, since: ms }
    before = { grids, pixels }
  }
  write(LENGTH_MS)
  gif.finish()
  return gif.bytes()
}

/** Characters where an eye or a tear meets another colour: one of the two is drawn in the wrong one. */
function clashesIn(animations: Record<string, Animation>): string[] {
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

const PREVIEW_DIR = join(import.meta.dirname, '..', '.preview')

/** Writes the pictures of a creature and answers what its GIF shows, in order. */
function preview(id: string, creature: Creature): string[] {
  // The acts of idling are shown one by one, not in the order they happen to come; the pet is in bed the same with the lamp just out.
  const { idle: _, lightsOut: __, encore, ...moods } = creature.animations
  // A creature with no second scene plays its first in its place: it is shown once.
  const second: Record<string, Animation> = encore === creature.animations.special ? {} : { encore }
  const shown: Record<string, Animation> = { ...creature.acts, ...moods, ...second, strideLeft: creature.stride.left, strideRight: creature.stride.right }
  const animations = Object.values(shown)
  const poses = [...new Map(animations.flat().map(({ grid }) => [grid.join(), grid])).values()]

  writeFileSync(join(PREVIEW_DIR, `${id}.png`), toPng(creature, draw(creature, poses, POSES)))
  writeFileSync(join(PREVIEW_DIR, `${id}.gif`), toGif(creature, animations))

  const { palette, animation: burst } = creature.burst
  const scene: Drawn = { width: creature.width, height: BURST_HEIGHT + creature.height, palette }
  writeFileSync(join(PREVIEW_DIR, `${id}-burst.png`), toPng(scene, draw(scene, burst.map(({ grid }) => grid), POSES)))
  writeFileSync(join(PREVIEW_DIR, `${id}-burst.gif`), toGif(scene, [burst]))

  writeFileSync(join(PREVIEW_DIR, `${id}-food.png`), drawMenu(creature.menu))

  console.log(`.preview/${id}.png, ${id}.gif, ${id}-burst.png, ${id}-burst.gif, ${id}-food.png`)
  // In the scenes and in rising props cover the pet on purpose.
  const { special: _scene, encore: _encore, risen: _risen, ...plain } = shown
  for (const clash of clashesIn(plain)) console.log(`colour clash, ${clash}`)
  return Object.keys(shown)
}

/** A page with the GIF of every creature and the names of what it does. */
function drawPage(creatures: readonly { id: string; rarity: Rarity; names: readonly string[] }[]): string {
  const figures = creatures.map(({ id, rarity, names }) => {
    const cells = names.map(name => `<span>${name}</span>`).join('')
    return `<figure><h2>${id} <span style="color:${TIERS[rarity]}">${'★'.repeat(rarity)}</span></h2><img src="${id}.gif" alt="${id}"><figcaption>${cells}</figcaption><img src="${id}-burst.gif" alt="burst of ${id}"><img src="${id}-food.png" alt="food of ${id}"></figure>`
  })
  return `<!doctype html><meta charset="utf-8"><title>Sidelings</title><style>${PAGE}</style>${figures.join('')}`
}

function openInBrowser(path: string): void {
  const openers: Partial<Record<NodeJS.Platform, string>> = { win32: 'explorer.exe', darwin: 'open' }
  const opening = spawn(openers[process.platform] ?? 'xdg-open', [path], { detached: true, stdio: 'ignore' })
  opening.on('error', () => console.log('Open it in a browser.'))
  opening.unref()
}

mkdirSync(PREVIEW_DIR, { recursive: true })
const id = process.argv[2]
if (id === undefined) {
  const page = join(PREVIEW_DIR, 'index.html')
  writeFileSync(page, drawPage(Object.entries(CREATURES).map(([name, creature]) => ({ id: name, rarity: creature.rarity, names: preview(name, creature) }))))
  console.log('All of them: .preview/index.html')
  openInBrowser(page)
} else {
  const creature = CREATURES[id]
  if (!creature) throw new Error(`No creature "${id}". There are: ${Object.keys(CREATURES).join(', ')}`)
  preview(id, creature)
}
