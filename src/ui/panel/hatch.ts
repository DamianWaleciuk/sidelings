import type { Creature, Grid, Palette } from '../../creatures/model/creature'
import { eggGrid, noise } from '../../creatures/model/egg'
import { HATCH_MS, HOLD_MS, OPENING_MS, SPIN, TELL_MS } from '../../creatures/model/hatch-timeline'
import { MOST_STARS } from '../../pet/nature'
import {
  ASIDE_MS, BLINK_MS, CONFETTI_MS, FALL, FLASH_MS, NAME_MS, RARE, RAYS, RAYS_FROM_MS, ROCKING, SCRAPS_FROM, SKETCH,
  STAR, STAR_HOP, STAR_PITCH, STAR_ROOM, cracksAt, fadingAt, lightAt, rayDensity, raysAt, rockAt, scrapsOf, shakeAt,
} from '../hatch/motion'
import { SHADOW_KEY, shadowIndex, shadowOf } from '../hatch/shadow'
import { HATCH_PICTURE } from '../styles/panel'
import { COLOURS, CONFETTI, EGG, HATCH, TIERS } from '../styles/theme'
import { escape } from './bubble'
import { pathsOf } from './svg'

// The opening of an egg as pictures that play by themselves, where no code of ours draws the
// frames: what moves is a layer, and its moments are keyframes. Each is the size of the sketch.

const { width: WIDTH, height: HEIGHT, floor: FLOOR } = SKETCH
const [MIDDLE_X, MIDDLE_Y] = [WIDTH / 2, FLOOR - SKETCH.centre]
/** Everything on the floor is so many times larger than drawn. */
const SCALE = 2
const TOLD_MS = HATCH_MS - HOLD_MS + TELL_MS
/** A picture has to be small, so the egg takes a new pose, and its light a new look, only so often. */
const SHAKE_STEP_MS = 40
const LIGHT_STEP_MS = 240

const [SEEN, UNSEEN] = ['visibility:visible', 'visibility:hidden']

/** What is so from a moment on, in ms. */
type Moment = readonly [ms: number, css: string]

const round = (value: number, digits = 1) => Number(value.toFixed(digits))

/** Keyframes of this name: each moment holds until the next, and the last to the end. */
function keyframes(name: string, length: number, moments: readonly Moment[]): string {
  const steps = moments.filter(([, css], index) => css !== moments[index - 1]?.[1])
  const end = steps.at(-1)?.[1] ?? ''
  return `@keyframes ${name}{${steps.map(([ms, css]) => `${round((ms / length) * 100, 3)}%{${css}}`).join('')}100%{${end}}}`
}

/** The rule for an element that goes through these moments, over and over where it `isLooped`. */
const rule = (id: string, length: number, moments: readonly Moment[], { isLooped = false, easing = 'step-end' } = {}) =>
  `#${id}{animation:${id} ${length}ms ${easing} ${isLooped ? 'infinite' : 'forwards'}}${keyframes(id, length, moments)}`

/** On the floor, in the middle, at its size. Filled with the colour behind it first, so that no ray goes through. */
function stand(grid: Grid, palette: Palette, { isSolid = false } = {}): string {
  const [left, top] = [(WIDTH - (grid[0]?.length ?? 0) * SCALE) / 2, FLOOR - grid.length * SCALE]
  const behind = isSolid ? '' : pathsOf(shadowOf(grid), { [SHADOW_KEY]: HATCH_PICTURE.stage })
  return `<g transform="translate(${left} ${top}) scale(${SCALE})">${behind}${pathsOf(grid, palette)}</g>`
}

/** The egg leaning from where it stands. */
function leaning(lean: number, lift = 0): string {
  return `transform:translateY(${-round(lift)}px) skewX(${round(-Math.atan(lean) * (180 / Math.PI), 2)}deg)`
}

/** The dots of all rays, round the middle, as they are when one of them is as likely as it ever is. */
const RAY_DOTS = Array.from({ length: RAYS.count }, (_, ray) => {
  const angle = (ray / RAYS.count) * Math.PI * 2
  const reach = Math.hypot(WIDTH / 2, Math.max(MIDDLE_Y, HEIGHT - MIDDLE_Y) / RAYS.flat)
  return Array.from({ length: Math.ceil((reach - RAYS.from) / RAYS.step) }, (_, index) => RAYS.from + index * RAYS.step)
    .filter(radius => noise(ray * 91 + Math.floor(radius)) < rayDensity(radius))
    .map(radius => `M${round(Math.cos(angle) * radius)} ${round(Math.sin(angle) * radius)}h0`)
    .join('')
}).join('')

/** They turn all the time. What else becomes of them goes by their id. */
const raysWith = (id: string, colour: string) =>
  `<g id="${id}" stroke="${colour}"><g transform="translate(${MIDDLE_X} ${MIDDLE_Y}) scale(1 ${RAYS.flat})"><path class="turn" stroke-linecap="square" stroke-width=".9" d="${RAY_DOTS}"/></g></g>`
const TURN_MS = Math.round((Math.PI * 2) / RAYS.turning)
/** With how far they have turned before, in ms. */
const turning = (from: number) => `.turn{animation:turn ${TURN_MS}ms linear -${Math.round(from)}ms infinite}@keyframes turn{to{transform:rotate(360deg)}}`

/** A ring of dots that runs out from the middle and is gone. Its dots are dashes of a few circles. */
function flash(colour: string, from: number): { svg: string; css: string } {
  const circles = Array.from({ length: HATCH_PICTURE.flashRings }, (_, ring) => `<circle r="${125 - ring * 5}" stroke-dasharray="${1.4 + (ring % 3) * 0.4} ${2 + ring * 0.7}"/>`).join('')
  return {
    svg: `<g transform="translate(${MIDDLE_X} ${MIDDLE_Y}) scale(1 .83)"><g id="flash" fill="none" stroke="${colour}" stroke-width="1.6">${circles}</g></g>`,
    css: `#flash{visibility:hidden;animation:flash ${FLASH_MS}ms linear ${from}ms}@keyframes flash{0%{visibility:visible;transform:scale(0)}100%{visibility:visible;transform:scale(1)}}`,
  }
}

/** Words under the floor, with the dark round them, so that no ray goes through. */
const caption = (words: string, colour: string, id?: string) =>
  `<text${id === undefined ? '' : ` id="${id}"`} x="${MIDDLE_X}" y="${HATCH_PICTURE.captionAt}" text-anchor="middle" font-family="${HATCH_PICTURE.font}" font-size="${HATCH_PICTURE.captionSize}" font-weight="bold" fill="${colour}" stroke="${HATCH_PICTURE.stage}" stroke-width="3" paint-order="stroke">${escape(words)}</text>`

/** Its stars in a row over the pet. The last one has the id `hop`. */
function starsOver({ rarity, height }: Creature): string {
  const [left, top] = [MIDDLE_X - Math.floor((MOST_STARS * STAR_PITCH) / 2), Math.max(0, FLOOR - height * SCALE - STAR_ROOM)]
  return Array.from({ length: MOST_STARS }, (_, star) => {
    const drawn = pathsOf(STAR, { X: star < rarity ? COLOURS.star : COLOURS.missing })
    return `<g transform="translate(${left + star * STAR_PITCH} ${top})"><g${star === rarity - 1 ? ' class="hop"' : ''}>${drawn}</g></g>`
  }).join('')
}

/** With reduced motion what plays goes, and the `end` is all there is. */
const REDUCED = '@media(prefers-reduced-motion:reduce){*{animation:none!important}.go{display:none}.end{display:inline}}'

/** A picture on the dark of its own, as the light of the egg would not be seen on a light theme. */
const toPicture = (css: string, content: string, play?: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WIDTH} ${HEIGHT}"${play === undefined ? '' : ` data-play="${play}"`}><style>${css}.end{display:none}${REDUCED}</style><rect width="${WIDTH}" height="${HEIGHT}" rx="${HATCH_PICTURE.corner}" fill="${HATCH_PICTURE.stage}"/>${content}</svg>`

/** A row of times this far apart. */
const every = (step: number, from: number, to: number) => Array.from({ length: Math.ceil((to - from) / step) }, (_, index) => from + index * step)

/** The egg before it is clicked, with what to do. It rocks a little now and then. */
export function restingEggSvg(words: string): string {
  const moments = [...every(SHAKE_STEP_MS, 0, ROCKING.ms), ROCKING.ms].map((ms): Moment => [ms, leaning(rockAt(ms))])
  return toPicture(`#egg{transform-origin:${MIDDLE_X}px ${FLOOR}px}${rule('egg', ROCKING.every, moments, { isLooped: true })}`, `<g id="egg">${stand(eggGrid('large'), EGG)}</g>${caption(words, COLOURS.grey)}`)
}

type Hatched = {
  creature: Creature
  name: string
  /** Another number for each opening, as the editor leaves a picture as it is while its source is the same. */
  play: number
}

/** The egg shakes and cracks, all shadows flit by, and the last one blinks. Nothing but that tells the stars. */
export function hatchSvg({ creature, shadows, target, name, play }: Hatched & { shadows: readonly Grid[]; target: number }): string {
  const tier = TIERS[creature.rarity]
  const css: string[] = [turning(0)]
  const add = (id: string, moments: readonly Moment[]) => css.push(rule(id, HATCH_MS, moments))

  add('rays', [[0, 'opacity:0'], ...every(LIGHT_STEP_MS, RAYS_FROM_MS, OPENING_MS).map((ms): Moment => [ms, `stroke:${EGG.L};opacity:${round(raysAt(ms), 2)}`]), [OPENING_MS, `stroke:${HATCH.rays};opacity:1`], [TOLD_MS, `stroke:${tier};opacity:1`]])

  // The egg, with a layer for each look of its light.
  css.push(`#egg{transform-origin:${MIDDLE_X}px ${FLOOR}px}`)
  add('egg', [...every(SHAKE_STEP_MS, 0, OPENING_MS).map((ms): Moment => { const { lean, lift } = shakeAt(ms); return [ms, leaning(lean, lift)] }), [OPENING_MS, UNSEEN]])
  const lights = [...new Set([0, 900, ...every(LIGHT_STEP_MS, 1_700, OPENING_MS)])].map((ms, index, all) => {
    const id = `l${index}`
    add(id, [[0, ms === 0 ? 'opacity:1' : 'opacity:0'], [ms, 'opacity:1'], [all[index + 1] ?? OPENING_MS, 'opacity:0']])
    const lit = eggGrid('large', { cracks: cracksAt(ms), light: lightAt(ms), seed: index }).map(row => row.replace(/[^L]/g, '.'))
    return `<g id="${id}">${pathsOf(lit, EGG)}</g>`
  })
  const whole = eggGrid('large')
  const lightAtEgg = `<g transform="translate(${(WIDTH - whole[0]!.length * SCALE) / 2} ${FLOOR - whole.length * SCALE}) scale(${SCALE})">${lights.join('')}</g>`

  // When each shadow shows.
  const moments = shadows.map((): Moment[] => [[0, UNSEEN]])
  let ms = OPENING_MS
  for (const [spin, long] of SPIN.entries()) {
    moments[shadowIndex(target, SPIN.length - spin, shadows.length)]?.push([ms, SEEN], [ms + long, UNSEEN])
    ms += long
  }
  moments[target]?.push([ms, SEEN])
  const flitting = shadows.map((shadow, index) => {
    add(`s${index}`, moments[index]!)
    return `<g id="s${index}">${stand(shadow, { [SHADOW_KEY]: HATCH.shadow }, { isSolid: true })}</g>`
  })
  add('blink', [[0, UNSEEN], ...every(BLINK_MS, TOLD_MS, HATCH_MS).map((at): Moment => [at, Math.floor((at - TOLD_MS + TELL_MS) / BLINK_MS) % 2 === 1 ? SEEN : UNSEEN])])
  add('asks', [[0, UNSEEN], [OPENING_MS, SEEN], [ms, UNSEEN]])
  add('tells', [[0, UNSEEN], [ms, SEEN]])
  const light = flash(EGG.L, OPENING_MS)

  return toPicture(
    css.join('') + light.css,
    [
      `<g class="go">${raysWith('rays', EGG.L)}`,
      `<g id="egg">${stand(whole, EGG)}${lightAtEgg}</g>`,
      ...flitting,
      `<g id="blink">${stand(shadows[target] ?? [], { [SHADOW_KEY]: tier }, { isSolid: true })}</g>`,
      `${light.svg}${caption('?', EGG.L, 'asks')}${caption('!', EGG.L, 'tells')}</g>`,
      `<g class="end">${stand(creature.still, creature.palette)}${starsOver(creature)}${caption(name, creature.palette.O)}</g>`,
    ].join(''),
    play,
  )
}

/** The creature is there, in its joy from then on: a flash, confetti, its stars and its name. */
export function hatchedSvg({ creature, name, play }: Hatched): string {
  const tier = TIERS[creature.rarity]
  const isRare = creature.rarity >= RARE
  const css: string[] = [turning(HATCH_MS)]
  if (!isRare) css.push(`#rays{opacity:0}`, rule('rays', CONFETTI_MS, every(LIGHT_STEP_MS, 0, CONFETTI_MS).map((ms): Moment => [ms, `opacity:${round(fadingAt(ms), 2)}`])))

  const joy = creature.animations.happy
  const length = joy.reduce((sum, { ms }) => sum + ms, 0)
  const poses = [...new Map(joy.map(({ grid }) => [grid.join('\n'), grid]))]
  let at = 0
  const starts = joy.map(({ grid, ms }) => ({ from: (at += ms) - ms, pose: grid.join('\n') }))
  const drawn = poses.map(([pose, grid], index) => {
    if (index > 0) css.push(`#p${index}{${UNSEEN}}`)
    if (poses.length > 1) css.push(rule(`p${index}`, length, starts.map((step): Moment => [step.from, step.pose === pose ? SEEN : UNSEEN]), { isLooped: true }))
    return `<g id="p${index}">${stand(grid, creature.palette)}</g>`
  })

  // All scraps fall alike, so each has only its own straight way: aside for a while, and up.
  const seconds = CONFETTI_MS / 1_000
  const aside = ASIDE_MS / 1_000
  css.push(
    `#fall{${UNSEEN};animation:fall ${CONFETTI_MS}ms cubic-bezier(.333,0,.667,.333)}@keyframes fall{0%{${SEEN};transform:translateY(0)}100%{${SEEN};transform:translateY(${round(FALL * seconds * seconds)}px)}}`,
    `#fall rect{animation:fly ${CONFETTI_MS}ms linear}@keyframes fly{0%{transform:none}${round((aside / seconds) * 100)}%{transform:translate(var(--x),calc(var(--y)*${round(aside / seconds, 3)}))}100%{transform:translate(var(--x),var(--y))}}`,
    `.late{animation:late ${NAME_MS}ms step-end}@keyframes late{0%{${UNSEEN}}}`,
    `.hop{animation:hop ${STAR_HOP.ms}ms linear ${NAME_MS}ms}@keyframes hop{0%{transform:translateY(-${STAR_HOP.dots}px)}}`,
  )
  const scraps = scrapsOf(creature.rarity).map(
    ({ aside: far, up }, index) => `<rect x="${MIDDLE_X}" y="${FLOOR - SCRAPS_FROM}" width="2" height="2" fill="${CONFETTI[index % CONFETTI.length]}" style="--x:${round(far * aside)}px;--y:${-round(up * seconds)}px"/>`,
  )
  const light = flash(tier, 0)
  return toPicture(
    css.join('') + light.css,
    `${raysWith('rays', tier)}${drawn.join('')}<g id="fall">${scraps.join('')}</g>${light.svg}<g class="late">${starsOver(creature)}${caption(name, creature.palette.O)}</g>`,
    play,
  )
}
