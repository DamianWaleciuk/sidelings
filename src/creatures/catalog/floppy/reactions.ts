import { once } from '../../model/late'
import { solid } from '../../model/scene'
import { BEATEN, disk } from './special'
import type { Pose } from './special'
import type { Grid } from '../../model/creature'
import type { Reactions } from '../../model/reactions'
import type { Placed, SceneStep } from '../../model/scene'

/** What disks are kept in, with a cross on its front. Its back is hidden. */
const BOX: Grid = [
  'KKKKKKKKKKKKKKKKKKKK',
  'K                  K',
  'KKKKKKKKKKKKKKKKKKKK',
  'K                  K',
  'K       LLLL       K',
  'K       LLLL       K',
  'K   LLLLLLLLLLLL   K',
  'K   LLLLLLLLLLLL   K',
  'K       LLLL       K',
  'K       LLLL       K',
  'K       LLLL       K',
  'KKKKKKKKLLLLKKKKKKKK',
]
/** The upper half of a disk that stands in it. */
const FILED: Grid = ['.OOOSSSSSSSSOO..', 'O   SSSSS  S  O.', 'O   SSSSS  S   O', 'O   SSSSS  S   O', 'O   SSSSSSSS   O', 'O              O', 'O              O', 'O              O']
const keyed = (grid: Grid, key: string): Grid => grid.map(row => row.replaceAll('O', key))
/** Cards between the disks stick out at both sides. */
const CARDED = once(() => FILED.map((row, y) => (y < 4 ? `..${row}..` : `YY${row}GG`)))

const props = once((): Record<string, Grid> => ({
  box: BOX,
  filed: FILED,
  filedOrange: keyed(FILED, 'D'),
  filedGreen: keyed(FILED, 'G'),
  dust: ['KK.K............K.KK', '.KKKK..........KKKK.'],
}))
let drawn = 0
/** The disk in a pose, behind the box or before what is left of it. */
function shown(ms: number, pose: Pose, ...over: Placed[]): SceneStep {
  const name = `disk ${(drawn += 1)}`
  props()[name] = solid(disk(pose))
  return { isGone: true, behind: [[name, -2, 0]], over, ms }
}
const leafing = (ms: number, ...over: Placed[]): SceneStep => ({ isGone: true, over: [...over, ['box', 0, 12]], ms })

/** Somebody looks for a disk in a box of them, and the right one comes by itself. */
export const REACTIONS: Reactions = {
  burst: {
    palette: { Y: '#fff07a', R: '#ff4d5e', B: '#4da3ff', G: '#5fe08a', V: '#c77dff' },
    // Arrows of shortcuts: a straight one and one that bends.
    bits: [['.RRRR', '..RRR', '.RR.R', 'RR...', 'R....'], ['...B.', '.BBBB', 'BB.B.', 'B....', 'B....']],
    way: 'fan',
  },
  // Its smile is in the drawing.
  hurt: () => ({ left: BEATEN() }),
  grave: () => [...CARDED(), ...BOX],
  props,
  // Once only, as each disk shown is added to the props.
  risen: once(() => [
    { isGone: true, over: [['grave', 0, 0]], ms: 200 },
    leafing(80, ['filed', 2, 8]),
    leafing(80, ['filedOrange', 2, 8]),
    leafing(120, ['filedOrange', 2, 4]),
    leafing(80, ['filedGreen', 2, 8]),
    leafing(120, ['filedGreen', 2, 4]),
    leafing(120),
    shown(80, { up: 0, wide: 16, eyes: 'open' }, ['box', 0, 12]),
    shown(200, { up: 4, wide: 16, eyes: 'open', look: -1 }, ['box', 0, 12]),
    shown(160, { up: 4, wide: 16, eyes: 'open', look: 1 }, ['box', 0, 12]),
    shown(80, { up: 0, wide: 16, eyes: 'closed' }, ['box', 0, 12]),
    shown(80, { up: 4, wide: 14, eyes: 'wide', mouth: 'grin' }, ['box', 0, 16]),
    { lift: 4, over: [['dust', 0, 20]], ms: 160 },
    shown(80, { high: 14, wide: 22, shutter: { high: 4 }, eyes: 'closed', mouth: 'grin' }, ['dust', 0, 20]),
    shown(80, { lean: -4, shutter: { x: -4 }, eyes: 'closed' }),
    shown(80, { lean: 4, shutter: { x: 4 }, eyes: 'closed' }),
    { eyes: 'smiling', ms: 200 },
    { ms: 200 },
  ]),
}
