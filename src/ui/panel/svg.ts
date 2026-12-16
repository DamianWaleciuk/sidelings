import { EMPTY } from '../../creatures/model/creature'
import type { Animation, Grid, Palette } from '../../creatures/model/creature'

/** An image knows nothing of the theme around it, so `text` becomes a grey that reads on light and dark. */
const TEXT = '#8e8e99'

/** One path for each colour, a rectangle for each run of dots. */
function pathsOf(grid: Grid, palette: Palette): string {
  const paths = new Map<string, string>()
  grid.forEach((row, y) => {
    for (const { 0: run, index: x } of row.matchAll(/(.)\1*/g)) {
      const key = run[0] ?? EMPTY
      if (key !== EMPTY) paths.set(key, `${paths.get(key) ?? ''}M${x} ${y}h${run.length}v1h-${run.length}z`)
    }
  })
  return [...paths].map(([key, d]) => `<path fill="${palette[key] === 'text' ? TEXT : palette[key]}" d="${d}"/>`).join('')
}

/**
 * An animation as one picture that plays by itself, for a surface that draws
 * images but runs no code of ours: each pose is drawn once and shown in its
 * turns, and the whole moves to the `x` of each step. The picture is as wide as
 * the pose unless told how wide, and starts `startMs` into the animation. With
 * reduced motion it stays on its first step.
 */
export function toSvg(animation: Animation, palette: Palette, { width = animation[0].grid[0]?.length ?? 0, startMs = 0 } = {}): string {
  const length = animation.reduce((sum, { ms }) => sum + ms, 0)
  let ms = 0
  const steps = animation.map(step => {
    const at = `${Number(((ms / length) * 100).toFixed(3))}%`
    ms += step.ms
    return { at, pose: step.grid.join('\n'), grid: step.grid, x: step.x ?? 0 }
  })
  const frames = (value: (step: (typeof steps)[number]) => string) =>
    steps.flatMap((step, index) => {
      const before = steps[index - 1]
      return before && value(before) === value(step) ? [] : [`${step.at}{${value(step)}}`]
    }).join('')

  const poses = [...new Map(steps.map(step => [step.pose, step.grid]))]
  const css = [
    `g{animation:${length}ms step-end -${startMs}ms infinite}`,
    `.p{visibility:hidden}`,
    `#m{animation-name:m;transform:translate(${steps[0]?.x ?? 0}px)}@keyframes m{${frames(step => `transform:translate(${step.x}px)`)}}`,
    ...poses.map(([pose], index) => `#p${index}{animation-name:p${index}}@keyframes p${index}{${frames(step => `visibility:${step.pose === pose ? 'visible' : 'hidden'}`)}}`),
    '@media(prefers-reduced-motion:reduce){g{animation:none!important}#p0{visibility:visible}}',
  ].join('')
  const groups = poses.map(([, grid], index) => `<g class="p" id="p${index}">${pathsOf(grid, palette)}</g>`).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${animation[0].grid.length}" shape-rendering="crispEdges"><style>${css}</style><g id="m">${groups}</g></svg>`
}
