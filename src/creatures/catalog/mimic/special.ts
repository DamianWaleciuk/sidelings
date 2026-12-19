import { EMPTY } from '../../model/creature'
import { once } from '../../model/late'
import { CELL_HEIGHT, CELL_WIDTH } from '../../model/paint'
import { lay, mirrored } from '../../model/scene'
import type { Grid } from '../../model/creature'
import type { Gaze, HalfRows, OwnPose } from '../../model/recipe'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** A pose is put together on a canvas as large as the frame: the chest with the room on both its sides, and the rows over it. */
const [WIDTH, HEIGHT, SIDE, TOP] = [32, 24, 2, 4]
const CANVAS: Grid = Array<string>(HEIGHT).fill(EMPTY.repeat(WIDTH))
const NOTHING = EMPTY.repeat(CELL_WIDTH)

export const whole = (half: Grid): Grid => mirrored(half.map(row => row.padEnd(WIDTH / 2, EMPTY)))
const turned = (row: string) => [...row].reverse().join('')
const flipped = (grid: Grid): Grid => grid.map(row => turned(row.padEnd(WIDTH, EMPTY)))

/** Lays a thing over another and takes every character it touches for itself, as one has one colour only. Row by row and not dot by dot, as it runs while the whole catalog loads. */
export function claim(under: Grid, over: Grid, x = 0, y = 0): Grid {
  const laid = lay(CANVAS, over, x, y)
  const result = [...under]
  for (let top = 0; top < HEIGHT; top += CELL_HEIGHT) {
    const rows = laid.slice(top, top + CELL_HEIGHT)
    if (rows.every(row => row === CANVAS[0])) continue
    for (let left = 0; left < WIDTH; left += CELL_WIDTH) {
      if (rows.every(row => row.startsWith(NOTHING, left))) continue
      rows.forEach((row, at) => {
        const line = result[top + at]!
        result[top + at] = line.slice(0, left) + row.slice(left, left + CELL_WIDTH) + line.slice(left + CELL_WIDTH)
      })
    }
  }
  return result
}

type Dot = readonly [x: number, y: number]
/** Something as thick as a tongue, along a path. */
export function thick(path: readonly Dot[], key = 'R'): Grid {
  const rows = CANVAS.map(row => [...row])
  const dab = (x: number, y: number) => {
    for (let dy = 0; dy < 4; dy++) {
      const inset = dy === 0 || dy === 3 ? 1 : 0
      for (let dx = inset; dx < 4 - inset; dx++) if (rows[y + dy]?.[x + dx] !== undefined) rows[y + dy]![x + dx] = key
    }
  }
  path.slice(1).forEach(([x, y], index) => {
    const [fromX, fromY] = path[index]!
    const far = Math.max(Math.abs(x - fromX), Math.abs(y - fromY), 1)
    for (let at = 0; at <= far; at++) dab(Math.round(fromX + ((x - fromX) * at) / far), Math.round(fromY + ((y - fromY) * at) / far))
  })
  return rows.map(row => row.join(''))
}

/** Eight rows each, as left halves with the room at the side. */
const LIDS = {
  plain: ['......GGGOOOOOOO', '....GGGG........', '...OGG..........', '...O............', '..O...GG........', '..O...GG........', '..O...GG........', '..OOOOOOOOOOOOOO'],
  /** With room for eyes: its bands are aside, and nothing shares a character with those. */
  eyed: ['......GGGOOOOOOO', '...GGGGG........', '..GG..OOOOOOOOOO', '..GG............', '..O.GG..........', '..O.GG..........', '..O.GG..........', '..OOOOOO......OO'],
} satisfies Record<string, Grid>
const LID_ROWS = LIDS.plain.length
const BOXES = {
  plain: ['..OOOOGGOOOOOOOO', '..O...GG........', '..O...GG........', '..OOOOGGOOOOOOOO', '..O...GG........', '..GG..GG........', '..GGG.GG........', '..GGGGOOOOOOOOOO'],
  toothed: ['..O...W...W.....', '..O..WWW.WWW....', '..O..WWW.WWW....', '..O..WWW.WWW....', '..OOOOGGOOOOOOOO', '..GG..GG........', '..GGG.GG........', '..GGGGOOOOOOOOOO'],
} satisfies Record<string, Grid>
/** They hang from the lid. */
const TEETH = {
  none: [],
  short: ['...WW...WW......', '...WW...WW......'],
  long: ['..WWW.WWW.WWW...', '..WWW.WWW.WWW...', '...W...W...W....'],
  /** Both rows of them, from one side to the other. */
  shut: ['..WW.WWW.WWW.WWW', '..WW.WWW.WWW.WWW', '', '..WW.WWW.WWW.WWW'],
  /** And a little further. */
  grin: ['WWWW.WWW.WWW.WWW', 'WWWW.WWW.WWW.WWW', '', '.WWW.WWW.WWW.WWW'],
} satisfies Record<string, Grid>
const HASP = ['GGGG', 'GGGG', 'G..G', 'GGGG']
const LOCK = ['GGGG', 'GGGG', 'GGGG', 'GGGG', 'G..G', 'GG.G', 'GGGG']

/** The left one, the right one is this turned round; `far` ones are not. */
const EYES = {
  open: ['.EE.', '.EE.'],
  left: ['EE..', 'EE..'],
  right: ['..EE', '..EE'],
  closed: ['', 'EEE.'],
  wide: ['.EE.', 'EEEE', 'EEEE', '.EE.'],
  crossed: ['E.E.', '.E..', 'E.E.'],
} satisfies Record<string, Grid>
type Look = keyof typeof EYES
/** Both of them, with their left dots in these rows. */
function withEyes(grid: Grid, look: Look, y: number, x = 9): Grid {
  const eye = EYES[look].map(row => row.padEnd(4, EMPTY))
  const isSame = look === 'left' || look === 'right'
  return claim(claim(grid, eye, x, y), isSame ? eye : eye.map(turned), WIDTH - 4 - x, y)
}

/** How the tongue lies, over the edge of the box. */
const TONGUES = {
  /** A bib, as it sits. */
  rests: [...Array<string>(TOP + 12).fill(''), '.............RRRRRR', ...Array<string>(6).fill('............RRRRRRRR'), '.............RRRRRR'],
  half: [...Array<string>(TOP + 10).fill(''), '.............RRRRRR', ...Array<string>(4).fill('............RRRRRRRR'), '.............RRRRRR'],
  /** On the floor, at the end of its strength. */
  lies: thick([[14, 14], [13, 18], [7, 20], [0, 20]]),
} satisfies Record<string, Grid>

type Parts = {
  /** Rows between the lid and the box. */
  gap?: 0 | 4 | 8
  box?: keyof typeof BOXES
  teeth?: keyof typeof TEETH
  eyes?: Look
  /** The eyes are not on the lid but in the dark under it. */
  isPeeking?: boolean
  tongue?: keyof typeof TONGUES
  /** Dots to the right that the lock has jumped; without it there is none. */
  lock?: number
}
/** The chest in those parts, on the ground. */
export function chest({ gap = 0, box = 'plain', teeth = 'none', eyes, isPeeking = false, tongue, lock }: Parts): Grid {
  const edge = HEIGHT - BOXES[box].length - gap
  const top = edge - LID_ROWS
  let grid = lay(lay(CANVAS, whole(BOXES[box]), 0, edge + gap), whole(LIDS[eyes === undefined || isPeeking ? 'plain' : 'eyed']), 0, top)
  if (gap > 0) grid = lay(grid, whole(TEETH[teeth]), 0, edge)
  grid = lock === undefined ? claim(grid, HASP, 14, top + 4) : claim(grid, LOCK, 14 + lock, top + 5)
  if (eyes !== undefined) grid = withEyes(grid, eyes, isPeeking ? edge + 1 : eyes === 'wide' ? top + 3 : top + 4)
  return tongue === undefined ? grid : claim(grid, TONGUES[tongue])
}

export const SITTING: Parts = { gap: 4, box: 'toothed', teeth: 'long', tongue: 'rests' }
/** The left half as it sits, without the room at its side. */
export const HALF: Grid = chest({ ...SITTING, eyes: 'open' }).slice(TOP).map(row => row.slice(SIDE, WIDTH / 2).replaceAll('E', EMPTY))

/** A pose as the two halves an own act takes. */
export const halvesOf = (grid: Grid): { left: HalfRows; right: HalfRows } => {
  const rows = grid.slice(TOP)
  return {
    left: Object.fromEntries(rows.map((row, y) => [y, row.slice(0, WIDTH / 2)])),
    right: Object.fromEntries(rows.map((row, y) => [y, turned(row.slice(WIDTH / 2))])),
  }
}

/** For its own act the box is higher, as the eyes the recipe draws must be in the dark over it. */
const HIGH_BOX = ['..O...GG........', '..O...GG........', '..OOOOGGOOOOOOOO', '..O...GG........', '..GG..GG........', '..GGG.GG........', '..GGGGOOOOOOOOOO']
const FRONTS = {
  /** A plain chest. Its shut eyes are a part of the band on its lid. */
  shut: whole(['', '', '', '......GGGOOOOOOO', '....GGGG........', '...OGG.G....GGGG', '..O...GG........', '..O...GG........', '..O...GG........', '..OOOOGGOOOOOOOO', '..OOOOGGOOOOOOOO', '..O...GG........', '..O...GG........', ...HIGH_BOX]),
  ajar: whole(['......GGGOOOOOOO', '....GGGG........', '..OGG...........', '..OOOOOOOOOOOOOO', '..O.............', '..O.............', '..O.............', '..O.............', '..OOOOGGOOOOOOOO', '..O...GG........', '..O...GG........', '..OOOOGGOOOOOOOO', '..O...GG........', ...HIGH_BOX]),
  /** The same with its teeth out. */
  bares: whole(['......GGGOOOOOOO', '....GGGG........', '..OGG...........', '..OOOOOOOOOOOOOO', '..WWWW........WW', '..WWWW........WW', '...WW..........W', '................', '...W....W....W..', '..WWW..WWW..WWW.', '..WWW..WWW..WWW.', '..WWW..WWW..WWW.', '..OOOOGGOOOOOOOO', ...HIGH_BOX]),
  bites: whole(['', '', '......GGGOOOOOOO', '....GGGG........', '..O.............', '..O.............', '..O.............', '..OOOO......OOOO', ...TEETH.shut, '..OOOOGGOOOOOOOO', ...HIGH_BOX]),
} satisfies Record<string, Grid>

/** Where the tongue feels about, from the dark over the box to the floor. To the left; the other way they are turned round. */
const FEELS = {
  tip: thick([[14, 6], [14, 10]]),
  half: thick([[14, 6], [11, 10], [7, 13]]),
  far: thick([[14, 6], [11, 10], [4, 15], [0, 16]]),
  /** It knocks on the floor and lifts its tip again. */
  knocks: thick([[14, 6], [11, 10], [4, 14], [0, 12], [0, 9]]),
  caught: thick([[14, 9], [14, 13]]),
  pulled: thick([[14, 9], [14, 10]]),
} satisfies Record<string, Grid>
const isToothed = (front: keyof typeof FRONTS) => front === 'bares' || front === 'bites'
function act(front: keyof typeof FRONTS, eyes: Gaze, ms: number, feel?: keyof typeof FEELS, flip?: 'flip'): OwnPose {
  const high = [...FRONTS[front], ...CANVAS].slice(0, HEIGHT)
  const locked = isToothed(front) ? high : claim(high, front === 'shut' ? LOCK : HASP, 14, 8)
  const tongue = feel === undefined ? CANVAS : FEELS[feel]
  return { ...halvesOf([...CANVAS.slice(0, TOP), ...claim(locked, flip ? flipped(tongue) : tongue)]), eyes, ms }
}

/** A plain chest, if nobody looks. It peeps out, feels about for something to eat, finds nothing, and shuts the lid on its own tongue. */
export const SIGNATURE = once(() => [
  { eyes: 'left', ms: 200 },
  act('bites', 'closed', 80),
  act('shut', 'closed', 360),
  act('ajar', 'open', 160),
  act('ajar', 'left', 240),
  act('ajar', 'right', 240),
  act('ajar', 'left', 80, 'tip'),
  act('ajar', 'left', 100, 'half'),
  act('ajar', 'left', 120, 'far'),
  act('ajar', 'left', 120, 'knocks'),
  act('ajar', 'left', 120, 'far'),
  act('ajar', 'open', 80, 'tip'),
  act('ajar', 'right', 120, 'far', 'flip'),
  act('ajar', 'right', 120, 'knocks', 'flip'),
  act('ajar', 'right', 80, 'half', 'flip'),
  act('ajar', 'open', 80, 'tip', 'flip'),
  // Nothing. Clack, clack.
  act('bares', 'open', 120),
  act('bites', 'closed', 100),
  act('bares', 'open', 100),
  act('shut', 'closed', 280, 'caught'),
  // Is that its own?
  act('ajar', 'crossed', 240, 'caught'),
  act('ajar', 'closed', 80, 'pulled'),
  act('shut', 'closed', 400),
  act('bares', 'open', 120),
] as const satisfies readonly OwnPose[])

/** Fuller with every gulp, until the boards bend. Left halves, from the ground up. */
const SWOLLEN = {
  full: [
    '.....GGGOOOOOOOO', '...GGG..........', '..GG..GG........', '..O...GG........', '.O....GG........', '.O....GG........', '.O....GG........', '.O....GG........', '.OOOOOGGOOOOOOOO', '.OOOOOGGOOOOOOOO',
    '.O....GG........', '.O....GG........', '.OOOOOGGOOOOOOOO', '.O....GG........', '.O....GG........', '..GG..GG........', '...GGG..........', '.....GGGOOOOOOOO',
  ],
  bursting: [
    '........GGOOOOOO', '.....GGGG.......', '...GGG..........', '..GG..GG........', '..O...GG........', '.O....GG........', '.O...GG.........', 'O....GG.........', 'O....GG.........', 'O...GG..........', 'O...GG..........',
    'OOOOGGOOOOOOOOOO', 'OOOOGGOOOOOOOOOO', 'O...GG..........', 'O...GG..........', 'O....GG.........', 'OOOOOGGOOOOOOOOO', '.O...GG.........', '.O....GG........', '..O...GG........', '..GG..GG........', '...GGG..........', '.....GGGG.......', '........GGOOOOOO',
  ],
} satisfies Record<string, Grid>
const swollen = (size: keyof typeof SWOLLEN, eyes: Look): Grid => {
  const top = HEIGHT - SWOLLEN[size].length
  return withEyes(claim(lay(CANVAS, whole(SWOLLEN[size]), 0, top), HASP, 14, size === 'full' ? 12 : 8), eyes, size === 'full' ? 9 : 4)
}

/** Other furniture, as it sees it. The teeth, the fittings and the eyes are still those of the chest. */
const FURNITURE = {
  lamp: [
    '.........GGOOOOO', '........GG......', '........O.......', '.......O........', '.......O........', '......O.........', '......O.........', '.....O..........', '.....O..........', '....GG..........', '....GGG.........', '....GGGOOOOOOOOO',
    '.....WWW..WWW...', '.....WWW..WWW...', '......W....W....', '................', '...............O', '...............O', '...............O', '...............O', '...............O', '...............O', '..........GGGGGG', '........GGGGGGGG',
  ],
  chair: [
    '....GGOOOOOOOOOO', '....GGGOOOOOOOOO', '....GG..........', '....OO..........', '....OO..........', '....OO..........', '....OO..........', '....OOOOOOOOOOOO', '....OO...OO.....', '....OO...OO.....', '....OO...OO.....', '....OO...OO.....',
    '..OOOOOOOOOOOOOO', '..OOOOOOOOOOOOOO', '..GG............', '..GGGOOOOOOOOOOO', '..OO.WWW.WWW.WWW', '..OO.WWW.WWW.WWW', '..OO..W...W...W.', '..OO............', '..OO............', '..OO............', '..OO............', '..GG............',
  ],
} satisfies Record<string, Grid>
/** With its tongue for a cord to pull, or for a cushion. */
const DRESSED = {
  lamp: (eyes: Look, isPulled = false) => claim(withEyes(whole(FURNITURE.lamp), eyes, 5, 10), thick([[20, 12], [20, isPulled ? 18 : 15]])),
  chair: (eyes: Look) => claim(claim(withEyes(whole(FURNITURE.chair), eyes, 3), HASP, 14, 4), ['.RRRRRRRRRR.', 'RRRRRRRRRRRR', 'RRRRRRRRRRRR', '.RRRRRRRRRR.', '........RRRR', '........RRRR', '.........RR.'], 10, 12),
}

const COIN = ['..GGGG..', '.GG..GG.', 'GG....GG', 'G..GG..G', 'G..GG..G', 'GG....GG', '.GG..GG.', '..GGGG..']
const COIN_EDGE = ['...GG...', '...GG...', '...GG...', '...GG...', '...GG...', '...GG...', '...GG...', '...GG...']
const BOOT = ['LLLLLL....', 'LLLLLL....', '.LLLL.....', '.LLLL.....', '.LLLLLLL..', '.LLLLLLLL.', 'LLLLLLLLLL', 'LLL..LLLLL']
const FALLING = [...BOOT].reverse()
/** It creeps up behind the lid of the shut chest, to what stands on that. */
export const CREEPS = once(() => ({
  peeps: thick([[27, 14], [28, 12]]),
  climbs: thick([[27, 14], [28, 10], [28, 5]]),
  reaches: thick([[27, 14], [28, 9], [27, 4], [22, 1], [21, 2]]),
  grabs: thick([[27, 14], [28, 9], [27, 4], [22, 0], [8, 0], [8, 4]]),
  /** Down the front, to the lock. */
  licks: thick([[26, 12], [27, 16], [22, 20]]),
  carries: thick([[27, 14], [28, 8], [26, 4], [18, 4]]),
} satisfies Record<string, Grid>))

const SHUT = once(() => chest({ lock: 0 }))
/** With something on its lid, and the tongue behind that. */
const topped = (thing: Grid, x: number, creep?: keyof ReturnType<typeof CREEPS>): Grid => claim(creep === undefined ? SHUT() : claim(SHUT(), CREEPS()[creep]), thing, x, 0)
const BITTEN = { gap: 4, teeth: 'shut' } as const satisfies Parts
const GRINNING = { gap: 4, teeth: 'grin' } as const satisfies Parts
const YAWNING = { gap: 8, box: 'toothed', teeth: 'long' } as const satisfies Parts

export const poses = once(() => ({
  swallows: chest({ ...SITTING, tongue: 'half', eyes: 'closed' }),
  hidesTongue: chest({ gap: 4, teeth: 'short', eyes: 'left' }),
  shut: SHUT(),
  lockLeft: chest({ lock: -2 }),
  lockRight: chest({ lock: 2 }),
  peeks: chest({ gap: 4, eyes: 'left', isPeeking: true }),
  spits: claim(chest({ gap: 4, eyes: 'open', isPeeking: true }), COIN_EDGE, 12, -4),
  baitTurns: topped(COIN_EDGE, 12),
  bait: topped(COIN, 12),
  baitPeeps: topped(COIN, 12, 'peeps'),
  baitClimbs: topped(COIN, 12, 'climbs'),
  baitReaches: topped(COIN, 12, 'reaches'),
  baitGrabs: topped(COIN, 12, 'grabs'),
  baitGoes: topped(COIN, 18, 'carries'),
  gapes: claim(chest({ ...YAWNING, eyes: 'wide' }), COIN, 12, 8),
  bites: chest({ ...BITTEN, eyes: 'closed' }),
  chews: chest({ ...YAWNING, eyes: 'closed', tongue: 'half' }),
  full: swollen('full', 'left'),
  fullToo: swollen('full', 'closed'),
  bursting: swollen('bursting', 'wide'),
  burstingToo: swollen('bursting', 'closed'),
  burps: claim(chest({ ...YAWNING, eyes: 'closed' }), BOOT, 12, 8),
  burped: claim(chest({ ...YAWNING, eyes: 'open', tongue: 'half' }), FALLING, 12, -2),
  slumps: chest({ gap: 0, eyes: 'crossed', tongue: 'lies' }),
  lamp: DRESSED.lamp('left'),
  lampPulled: DRESSED.lamp('closed', true),
  lampSees: DRESSED.lamp('open'),
  chair: DRESSED.chair('right'),
  chairSees: DRESSED.chair('open'),
  grins: chest({ ...GRINNING, eyes: 'left' }),
  /** The corners of its mouth have left the chest. */
  grinsMore: claim(chest({ ...GRINNING, eyes: 'right' }), whole(['WW', 'WW', 'WW', 'WW']), 0, 8),
  boot: topped(BOOT, 12),
  bootGoes: topped(BOOT, 16, 'carries'),
} satisfies Record<string, Grid>))

const props = once(() => ({
  ...poses(),
  light: ['...EE.', '..EE..', '.EE...', '......', '.EE...', 'EE....'],
  puff: ['.VV..VV.', 'VVVVVVVV', 'VV.VV.VV', '.VV..VV.'],
  glint: ['..Y..', 'Y.Y.Y', '.YYY.', 'Y.Y.Y', '..Y..'],
} satisfies Special['props']))

/** Counted over the whole frame, with the room on both its sides. */
export const at = (name: string, x = 0, y = 0, flip?: 'flip'): Placed => [name, x - SIDE, y, flip]
export const shown = (ms: number, ...over: Placed[]): SceneStep => ({ isGone: true, over, ms })

/** A plain chest with a coin for bait, which its own tongue cannot leave alone. It swells, gives back a boot, tries to be a lamp and a chair, and grins too widely. */
export const SPECIAL: Special = {
  palette: { L: '#4f9df0', V: '#9be07a', Y: '#ffffff' },
  props,
  steps: () => [
    shown(80, at('swallows')),
    shown(80, at('hidesTongue')),
    shown(80, at('bites')),
    shown(240, at('shut')),
    shown(80, at('lockLeft')),
    shown(80, at('lockRight')),
    shown(320, at('shut')),
    shown(120, at('peeks')),
    shown(80, at('spits')),
    shown(80, at('baitTurns')),
    shown(80, at('bait')),
    shown(80, at('baitTurns')),
    shown(240, at('bait'), at('glint', 22, 0)),
    shown(120, at('baitPeeps')),
    shown(100, at('baitClimbs')),
    shown(120, at('baitReaches')),
    shown(100, at('baitGrabs')),
    shown(80, at('baitGoes')),
    shown(120, at('gapes')),
    shown(80, at('bites')),
    shown(80, at('chews')),
    shown(80, at('bites')),
    shown(80, at('full')),
    shown(80, at('bursting')),
    shown(80, at('fullToo')),
    shown(80, at('bursting')),
    shown(160, at('burstingToo')),
    shown(80, at('burps')),
    shown(100, at('burped'), at('puff', 22, 12), at('puff', 2, 12)),
    shown(160, at('slumps'), at('puff', 22, 4), at('puff', 4, 0)),
    shown(120, at('lamp')),
    shown(80, at('lampPulled')),
    // It is on, and proud of it.
    shown(240, at('lampSees'), at('light', 0, 16), at('light', 26, 16, 'flip')),
    shown(240, at('chair')),
    shown(120, at('chairSees', 0, 4)),
    shown(160, at('grins')),
    shown(160, at('grinsMore')),
    // There is the boot again.
    shown(160, at('boot')),
    shown(80, at('bootGoes')),
    shown(80, at('chews')),
    { eyes: 'smiling', ms: 160 },
  ],
}
