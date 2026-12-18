/**
 * Makes the pictures of the README: npm run media [-- <scene>].
 * Writes media/<scene>.gif, and the icon and the picture of the repository as they are (`stills.ts`). With `--at <ms>` after the scene it writes .preview/<scene>-<ms>.png instead, to look at one moment.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

import { openCamera } from './browser'
import { toGif } from './gif'
import type { Frame } from './gif'
import { SCENES } from './scenes'
import { STILLS } from './stills'
import { DENSITY, PAGE, SMALL } from './style'

/** As often as the pet itself looks at the clock. */
const TICK_MS = 40
const ROOT = join(import.meta.dirname, '..', '..')

const [only, , at] = process.argv.slice(2)
const names = only === undefined ? [...Object.keys(SCENES), ...Object.keys(STILLS)] : [only]
const camera = await openCamera(PAGE)
try {
  for (const name of names) {
    const still = STILLS[name]?.()
    if (still !== undefined) {
      await camera.aim(still.width, still.height, DENSITY)
      writeFileSync(join(ROOT, still.path), await camera.shoot(still.html))
      console.log(still.path)
      continue
    }
    const open = SCENES[name]
    if (open === undefined) throw new Error(`No scene "${name}". There are: ${[...Object.keys(SCENES), ...Object.keys(STILLS)].join(', ')}`)
    const { width, height, lengthMs, draw } = open()
    await camera.aim(width, height, SMALL.has(name) ? 1 : DENSITY)

    const end = at === undefined ? lengthMs : Number(at) + TICK_MS
    const frames: Frame[] = []
    let shown: string | undefined
    for (let ms = 0; ms < end; ms += TICK_MS) {
      const page = draw(ms)
      const last = frames.at(-1)
      const png = page === shown ? last?.png : at === undefined ? await camera.shoot(page) : undefined
      // Another page may still look the same.
      if (png && last?.png.equals(png)) last.ms += TICK_MS
      else if (png) frames.push({ png, ms: TICK_MS })
      shown = page
    }

    const path = at === undefined ? join('media', `${name}.gif`) : join('.preview', `${name}-${at}.png`)
    const bytes = at === undefined ? toGif(frames) : await camera.shoot(shown ?? '')
    mkdirSync(join(ROOT, path, '..'), { recursive: true })
    writeFileSync(join(ROOT, path), bytes)
    console.log(`${path}: ${frames.length} frames, ${Math.round(bytes.length / 1024)} KB`)
  }
} finally {
  await camera.close()
}
