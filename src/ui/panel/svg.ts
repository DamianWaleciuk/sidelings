import { TICK_MS } from '../../creatures/model/animation'
import { EMPTY } from '../../creatures/model/creature'
import type { Animation, Grid, Palette, Step } from '../../creatures/model/creature'
import type { Play } from '../../creatures/model/play'
import { COLOURS } from '../styles/theme'

/** One path for each colour, a rectangle for each run of dots. The theme's `text` becomes a grey, as an image knows no theme. */
export function pathsOf(grid: Grid, palette: Palette): string {
  const paths = new Map<string, string>()
  grid.forEach((row, y) => {
    for (const { 0: run, index: x } of row.matchAll(/(.)\1*/g)) {
      const key = run[0] ?? EMPTY
      if (key !== EMPTY) paths.set(key, `${paths.get(key) ?? ''}M${x} ${y}h${run.length}v1h-${run.length}z`)
    }
  })
  return [...paths].map(([key, d]) => `<path fill="${palette[key] === 'text' ? COLOURS.grey : palette[key]}" d="${d}"/>`).join('')
}

export type PictureOptions = { width?: number; isOnce?: boolean; still?: Step; play?: number }

/** How a picture plays what the creature does in the act with this id. */
export const playing = ({ isOnce, still }: Play, id: number): PictureOptions => ({ isOnce, still, ...(isOnce && { play: id }) })

/**
 * An animation as one picture that plays by itself, for a surface that draws
 * images but runs no code of ours: each pose is drawn once and shown in its
 * turns, and the whole moves to the `x` of each step. The picture is as wide as
 * the pose unless told how wide. Played once, it stays on its last step. With
 * reduced motion it shows the `still` step, the first one unless told. The
 * editor leaves a picture as it is while its source is the same, so each `play`
 * has a number in it: another one begins from the start. The editor paints what has
 * any animation in it 30 times a second, out of the little time it gives a mod, so
 * a drawing of one step has none. It paints a picture as it loads and then every
 * 33 ms, so a first step of one tick would be seen for two of its frames: a `play`
 * begins a tick in, and the pet is seen to answer in the first.
 */
export function toSvg(animation: Animation, palette: Palette, options: PictureOptions = {}): string {
  const { width = animation[0].grid[0]?.length ?? 0, isOnce = false, still = animation[0], play } = options
  const toPicture = (content: string) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${animation[0].grid.length}" shape-rendering="crispEdges"${play === undefined ? '' : ` data-play="${play}"`}>${content}</svg>`
  if (animation.length === 1) {
    const { grid, x = 0 } = animation[0]
    return toPicture(`<g${x === 0 ? '' : ` transform="translate(${x})"`}>${pathsOf(grid, palette)}</g>`)
  }

  const length = animation.reduce((sum, { ms }) => sum + ms, 0)
  let ms = 0
  const steps = animation.map(step => {
    const at = `${Number(((ms / length) * 100).toFixed(3))}%`
    ms += step.ms
    return { at, pose: step.grid.join('\n'), grid: step.grid, x: step.x ?? 0 }
  })
  const begun = play === undefined || length <= TICK_MS ? '' : ` -${TICK_MS}ms`
  // Without an end of its own a picture played once would go back to how it is without its animation.
  const played = isOnce ? [...steps, ...steps.slice(-1).map(step => ({ ...step, at: '100%' }))] : steps
  const frames = (value: (step: (typeof steps)[number]) => string) =>
    played.flatMap((step, index) => {
      const before = played[index - 1]
      return step.at !== '100%' && before && value(before) === value(step) ? [] : [`${step.at}{${value(step)}}`]
    }).join('')

  const poses = [...new Map([still, ...animation].map(({ grid }) => [grid.join('\n'), grid]))]
  const css = [
    `g{animation:${length}ms step-end${begun} ${isOnce ? 'forwards' : 'infinite'}}`,
    `.p{visibility:hidden}`,
    `#m{animation-name:m;transform:translate(${still.x ?? 0}px)}@keyframes m{${frames(step => `transform:translate(${step.x}px)`)}}`,
    ...poses.map(([pose], index) => `#p${index}{animation-name:p${index}}@keyframes p${index}{${frames(step => `visibility:${step.pose === pose ? 'visible' : 'hidden'}`)}}`),
    '@media(prefers-reduced-motion:reduce){g{animation:none!important}#p0{visibility:visible}}',
  ].join('')
  const groups = poses.map(([, grid], index) => `<g class="p" id="p${index}">${pathsOf(grid, palette)}</g>`).join('')
  return toPicture(`<style>${css}</style><g id="m">${groups}</g>`)
}
