import { once } from '../../model/late'
import { BEATEN, draw } from './special'
import type { Pose } from './special'
import type { Grid } from '../../model/creature'
import type { Reactions } from '../../model/reactions'
import type { Placed, SceneStep } from '../../model/scene'

/** A binder on its shelf, with a clip on its back for whom it holds, and the ring to pull it out by. Nothing shows through it. */
const BINDER: Grid = [
  'GGGGGGGGGGGGGGGG',
  'GGGGGGGGGGGGGGGG',
  'GG            GG',
  'GG            GG',
  'GG   OOOOOO   GG',
  'GG  O      O  GG',
  'GG  O OOOO O  GG',
  'GG  O O  O O  GG',
  'GG  O O  O O  GG',
  'GG  O O    O  GG',
  'GG    O    O  GG',
  'GG    OOOOO   GG',
  'GG            GG',
  'GG   OOOOOO   GG',
  'GG  OO    OO  GG',
  'GG  OO    OO  GG',
  'GG  OO    OO  GG',
  'GG   OOOOOO   GG',
  'GG            GG',
  'GGGGOOOOOOOOGGGG',
]

/** The clip behind what is left of the binder, which sinks. */
const BEHIND = {
  sheetUp: { isGone: true, sheets: [{ x: 5, y: 2, wide: 14, high: 12, lean: 2 }] },
  sheetOff: { isGone: true, sheets: [{ x: 15, y: 0, wide: 14, high: 8, lean: 4 }] },
  /** An end of it looks out first. */
  looks: { shape: ['straight', 'hook', 0.5], mouth: 'none' },
  looksOn: { shape: 'zigzag', mouth: 'none' },
  peeps: { eyes: 'open', look: -1 },
  peepsOn: { eyes: 'open', look: 1 },
  ducks: { high: 0.7, eyes: 'closed' },
  lands: { high: 0.9, wide: 1.1, eyes: 'closed', mouth: 'grin' },
  leans: { lean: -2, eyes: 'smiling', mouth: 'grin' },
} satisfies Record<string, Pose>

const props = once(() => ({
  ...Object.fromEntries(Object.entries(BEHIND).map(([name, pose]) => [name, draw(pose)])),
  binder: BINDER,
  sheet: ['.WWWWWW', '.W....W', 'W....W.', 'W....W.', '.W....W', '.WWWWWW'],
}))
const behind = (name: keyof typeof BEHIND, ms: number, ...over: Placed[]): SceneStep => ({ isGone: true, behind: [[name, -2, 0]], over, ms })
const sunk = (y: number, x = 2): Placed => ['binder', x, y]

/** Filed away for good. It finds the way out by itself, for once. */
export const REACTIONS: Reactions = {
  palette: { G: '#3f9e78' },
  burst: {
    palette: { Y: '#fff07a', R: '#ff5a5f', B: '#5cb8ff', G: '#63d68a', V: '#c58bff' },
    // A drawing pin, and an envelope.
    bits: [['RRRR', '.RR.', 'RRRR', '.R..', '.R..'], ['BBBBBB', 'BB..BB', 'B.BB.B', 'BBBBBB']],
    way: 'float',
  },
  // Its smile is in the drawing.
  hurt: () => ({ left: BEATEN() }),
  grave: BINDER,
  props,
  risen: () => [
    { isGone: true, over: [['grave', 0, 0]], ms: 240 },
    { isGone: true, over: [sunk(4, 4)], ms: 80 },
    { isGone: true, over: [sunk(4, 0)], ms: 80 },
    behind('sheetUp', 80, sunk(8)),
    behind('sheetOff', 80, sunk(8)),
    behind('looks', 200, sunk(12)),
    behind('looksOn', 160, sunk(12)),
    behind('peeps', 160, sunk(12)),
    behind('peepsOn', 120, sunk(12)),
    behind('ducks', 80, sunk(12)),
    { lift: 4, over: [sunk(20), ['sheet', -2, 12], ['sheet', 18, 16, 'flip']], ms: 160 },
    behind('lands', 120, ['sheet', -2, 20], ['sheet', 18, 20, 'flip']),
    behind('leans', 120),
    { eyes: 'smiling', ms: 200 },
    { ms: 160 },
  ],
}
