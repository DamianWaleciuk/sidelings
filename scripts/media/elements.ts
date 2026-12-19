/** Turns what the mod draws into HTML, so that the pictures of the README come from the mod's own drawing code. */
import type { Elements } from 'claude-code'

import { DOT_BITS, BRAILLE_BASE } from '../../src/creatures/model/paint'
import Bubble from '../../src/ui/terminal/Bubble'
import Pet from '../../src/ui/terminal/Pet'
import Shield from '../../src/ui/terminal/Shield'
import { COLUMN, LINE } from '../../src/ui/styles/panel'
import { CHAR, THEME } from './style'

type Props = Readonly<Record<string, unknown>>
type Drawn = { type: string; props: Props; children: readonly unknown[] }
type Unit = { width: number; height: number }

const TERMINAL: Unit = CHAR
const PANEL: Unit = { width: COLUMN, height: LINE }

const NAMES = ['Box', 'Text', 'Button', 'Svg', 'Markdown', 'Client'] as const
const TABLE = Object.fromEntries(NAMES.map(name => [name, name])) as unknown
export const terminalElements = TABLE as Elements['terminal']
export const panelElements = TABLE as Elements['vscode']

/** What JSX in the mod compiles to; Claude Code gives its own. */
Object.assign(globalThis, { h: (type: string, props: Props | null, ...children: unknown[]): Drawn => ({ type, props: props ?? {}, children }) })

export const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;')

/** Characters that have to meet without gaps, as terminals draw them: dots, blocks and the lines of frames. In pixels of a cell. */
function pathOf(character: string): { fill?: string; line?: string } | undefined {
  const { width: w, height: h } = CHAR
  const [x, y, r] = [w / 2, h / 2, w / 2]
  const code = character.charCodeAt(0) - BRAILLE_BASE
  if (code >= 0 && code < 256) {
    const step = w / 2
    return { fill: DOT_BITS.flatMap((row, dy) => row.map((bit, dx) => (code & bit ? `M${dx * step} ${dy * step}h${step - 1}v${step - 1}h-${step - 1}z` : ''))).join('') }
  }
  const quarter = (right: number, low: number) => `M${right * x} ${low * y}h${x}v${y}h-${x}z`
  const blocks: Record<string, string> = {
    '█': `M0 0h${w}v${h}h-${w}z`,
    '▀': `M0 0h${w}v${y}h-${w}z`,
    '▄': `M0 ${y}h${w}v${y}h-${w}z`,
    '▆': `M0 ${h / 4}h${w}v${(h * 3) / 4}h-${w}z`,
    '▗': quarter(1, 1),
    '▖': quarter(0, 1),
    '▛': quarter(0, 0) + quarter(1, 0) + quarter(0, 1),
    '▜': quarter(0, 0) + quarter(1, 0) + quarter(1, 1),
  }
  const lines: Record<string, string> = {
    '─': `M0 ${y}H${w}`,
    '│': `M${x} 0V${h}`,
    '╭': `M${w} ${y}A${r} ${r} 0 0 0 ${x} ${y + r}V${h}`,
    '╮': `M0 ${y}A${r} ${r} 0 0 1 ${x} ${y + r}V${h}`,
    '╰': `M${x} 0V${y - r}A${r} ${r} 0 0 0 ${w} ${y}`,
    '╯': `M${x} 0V${y - r}A${r} ${r} 0 0 1 0 ${y}`,
  }
  if (blocks[character] !== undefined) return { fill: blocks[character] }
  return lines[character] === undefined ? undefined : { line: lines[character] }
}

const EMOJI = /^\p{Extended_Pictographic}/u

/** Text for the terminal: letters as they are, the rest drawn. */
export function terminalText(text: string): string {
  let html = ''
  let cells: string[] = []
  const flush = () => {
    if (cells.length === 0) return
    const width = cells.length * CHAR.width
    const paths = cells.map((cell, index) => {
      const { fill, line } = pathOf(cell) ?? {}
      return `<path transform="translate(${index * CHAR.width})" ${fill === undefined ? `d="${line}" fill="none" stroke="currentColor"` : `d="${fill}" fill="currentColor"`}/>`
    })
    html += `<svg class="cells" width="${width}" height="${CHAR.height}" viewBox="0 0 ${width} ${CHAR.height}">${paths.join('')}</svg>`
    cells = []
  }
  for (const { segment } of new Intl.Segmenter().segment(text)) {
    if (pathOf(segment)) cells.push(segment)
    else {
      flush()
      html += EMOJI.test(segment) ? `<span class="wide">${segment}</span>` : escape(segment)
    }
  }
  flush()
  return html
}

const colourOf = (colour: unknown) => (typeof colour === 'string' ? (THEME[colour] ?? colour) : undefined)

const SIZES = {
  width: 'width', minWidth: 'width', left: 'width', right: 'width', marginLeft: 'width', marginRight: 'width', paddingLeft: 'width', paddingRight: 'width', columnGap: 'width',
  height: 'height', minHeight: 'height', top: 'height', bottom: 'height', marginTop: 'height', marginBottom: 'height', rowGap: 'height',
} as const satisfies Record<string, keyof Unit>
const SAME = ['position', 'flexDirection', 'flexGrow', 'flexShrink', 'flexWrap', 'alignItems', 'justifyContent', 'overflow'] as const
const dashed = (name: string) => name.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)

/** A running `Client`: the state and timers Claude Code would keep for it. */
type Instance = { state: unknown; timers: { ms: number; left: number; run: () => void }[] }

/** Draws trees of the mod as of a moment, and keeps its `Client`s running between them. */
export class Stage {
  private readonly instances = new Map<string, Instance>()
  /** How long the mood shown has been on, for pictures that play by themselves. */
  pictureMs = 0
  /** How long the picture of a stroll has been on. */
  strollMs = 0

  constructor(private readonly surface: 'terminal' | 'panel', /** Where floats that keep `above` the prompt count from, in rows. */ private readonly above = 0) {}

  advance(ms: number): void {
    for (const { timers } of this.instances.values()) {
      for (const timer of timers) {
        timer.left -= ms
        if (timer.left > 0) continue
        timer.left += timer.ms
        timer.run()
      }
    }
  }

  draw(node: unknown): string {
    if (Array.isArray(node)) return node.map(child => this.draw(child)).join('')
    if (node === null || node === undefined || typeof node === 'boolean') return ''
    if (typeof node !== 'object') return this.surface === 'terminal' ? terminalText(String(node)) : escape(String(node))
    const { type, props, children } = node as Drawn
    if (type === 'Box') return this.box(props, this.draw(children))
    if (type === 'Text') return this.text(props, this.draw(children))
    if (type === 'Button') return this.button(props, children)
    if (type === 'Client') return this.client(props)
    if (type === 'Svg') return this.picture(props)
    // The cog is a link of its own; every other link is a blank one to click on.
    if (type === 'Markdown') return /^\[\s*\]/.test(String(props['text'])) ? '' : `<span>${/^\[(.*)\]/.exec(String(props['text']))?.[1] ?? ''}</span>`
    throw new Error(`No way to draw a ${type}`)
  }

  private box(props: Props, inside: string): string {
    const unit = this.surface === 'terminal' ? TERMINAL : PANEL
    const { paddingX, paddingY, marginY, ...rest } = props
    const isFramed = props['borderStyle'] !== undefined
    const all: Props = { marginTop: marginY, marginBottom: marginY, ...rest }
    const css: string[] = []
    for (const [name, way] of Object.entries(SIZES)) {
      const value = all[name]
      if (typeof value === 'string') css.push(`${dashed(name)}:${value}`)
      if (typeof value !== 'number') continue
      const rows = name === 'bottom' && props['anchor'] === 'above' ? value + this.above : value
      css.push(`${dashed(name)}:${rows * unit[way]}px`)
    }
    for (const name of SAME) if (all[name] !== undefined) css.push(`${dashed(name)}:${String(all[name])}`)
    const edge = isFramed ? 1 : 0
    const pad = (value: unknown, size: number) => ((typeof value === 'number' ? value : 0) + edge) * size
    css.push(`padding:${pad(paddingY, unit.height)}px ${pad(paddingX, unit.width)}px`)
    const colour = colourOf(props['borderColor']) ?? '#8e8e99'
    const frame = isFramed
      ? `<i class="frame" style="inset:${unit.height / 2}px ${unit.width / 2}px;border-color:${colour};border-radius:6px;${props['borderDimColor'] ? 'opacity:.5' : ''}"></i>`
      : ''
    return `<div class="box" style="${css.join(';')}">${frame}${inside}</div>`
  }

  private text(props: Props, inside: string): string {
    const css = [
      props['color'] !== undefined && `color:${colourOf(props['color'])}`,
      props['backgroundColor'] !== undefined && `background:${colourOf(props['backgroundColor'])}`,
      props['bold'] === true && 'font-weight:bold',
      props['italic'] === true && 'font-style:italic',
      props['dimColor'] === true && 'opacity:.6',
    ].filter(Boolean)
    return `<span class="text" style="${css.join(';')}">${inside}</span>`
  }

  private button({ label, dimColor, variant }: Props, children: readonly unknown[]): string {
    if (this.surface === 'panel') return `<span class="button ${variant === 'primary' ? 'primary' : ''}" style="${dimColor ? 'opacity:.75' : ''}">${escape(String(label))}</span>`
    return children.length > 0 ? this.draw(children) : `<span class="text" style="${dimColor ? 'opacity:.6' : ''}">[ ${terminalText(String(label))} ]</span>`
  }

  private client({ key, module, props, width, height }: Props): string {
    const modules: Record<string, unknown> = { './Pet.tsx': Pet, './Bubble.tsx': Bubble, './Shield.tsx': Shield }
    const draw = modules[String(module)] as ((props: unknown, surface: unknown) => unknown) | undefined
    // The lookout and the level only look, and have nothing to show.
    if (draw === undefined) return ''
    const instance = this.instances.get(String(key)) ?? { state: undefined, timers: [] }
    this.instances.set(String(key), instance)
    const surface = {
      elements: TABLE,
      get state() {
        return instance.state
      },
      setState: (state: unknown) => void (instance.state = state),
      every: (ms: number, run: () => void) => void instance.timers.push({ ms, left: ms, run }),
      onPointer: () => undefined,
      post: () => undefined,
      isWindowFocused: true,
      isMotionReduced: false,
      beneath: [],
    }
    const drawn = this.box({ width, height, flexShrink: 0 }, this.draw(draw(props, surface)))
    // A bubble over the head, which a scene may draw higher (`BUBBLE_LIFT`).
    const isOverHead = module === './Bubble.tsx' && typeof (props as { tip?: unknown } | undefined)?.tip === 'number'
    return isOverHead ? drawn.replace('class="box"', 'class="box over-head"') : drawn
  }

  /** A picture stopped at its moment, in the colour of the editor's text. A stroll has a time of its own; an act played once has a number, which a stroll has not. */
  private picture({ source, width, height }: Props): string {
    const ms = String(source).includes('forwards') && !String(source).includes('data-play') ? this.strollMs : this.pictureMs
    const still = `<style>svg{color:#ccc}g{animation-delay:-${ms}ms!important;animation-play-state:paused!important}</style></svg>`
    const data = Buffer.from(String(source).replace(/<\/svg>$/, still)).toString('base64')
    const size = width === undefined ? 'width:100%' : `width:${Number(width)}px;height:${Number(height)}px`
    return `<img style="${size}" src="data:image/svg+xml;base64,${data}">`
  }
}
