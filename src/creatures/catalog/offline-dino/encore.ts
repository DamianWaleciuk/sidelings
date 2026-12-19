import { once } from '../../model/late'
import { dino, FLOORS, POSES, props as run } from './special'
import type { Grid } from '../../model/creature'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** The ball of fire, with its front to the left and its tail behind it. */
const FIRE: Grid = [
  '......FFFFFFFFFF...FFFFF....',
  '...FFFFFFFFFFFFFFFFFFFFFFFF.',
  '..FFFFFFFFFFFFFFFFFFFF...FFF',
  '.FFFFFFFFFFFFFFFFFFFFFFF....',
  'FFFFYYYYYYYYYYYYFFFFFFFFFF..',
  'FFFFYYYYYYYYYYYYYYFFFFFFFFFF',
  'FFFFYYYYYYYYYYYYYYFFFFFF..FF',
  'FFFFYYYYYYYYYYYYFFFFFFFF....',
  '.FFFFFFFFFFFFFFFFFFFFFFFFF..',
  '..FFFFFFFFFFFFFFFFFFFF..FFFF',
  '...FFFFFFFFFFFFFFFFFFFFFF...',
  '......FFFFFFFFFF....FFFF....',
]

const props = once(() => {
  const { ground0, ground1, ground2, ground3, signal } = run()
  return {
    ...POSES(),
    ground0, ground1, ground2, ground3, signal,
    glances: dino({ eye: 'right', tail: 'level' }),
    stares: dino({ head: 'half', eye: 'right', tail: 'up', body: 'tiptoe' }),
    flees: dino({ head: 'gapes', eye: 'right', body: 'apart', tail: 'high', arm: 'half' }),
    fleesOn: dino({ head: 'gapes', eye: 'right', body: 'passing', tail: 'level', arm: 'half' }),
    reaches: dino({ head: 'up', eye: 'smiling', arm: 'out', body: 'tiptoe', tail: 'high' }),
    cheers: dino({ head: 'gapes', eye: 'smiling', arm: 'out', body: 'tucked', tail: 'level' }),
    loses: dino({ head: 'gapes', eye: 'left', arm: 'out', tail: 'level' }),
    droops: dino({ head: 'sunk', eye: 'left', arm: 'hangs', tail: 'limp' }),
    struck: dino({ head: 'sunk', eye: 'dazed', arm: 'hangs', tail: 'high', body: 'buckles', nod: 1 }),
    inspects: dino({ head: 'sunk', eye: 'left', arm: 'rests', tail: 'level' }),
    // Seen from further away.
    far: ['..OOOOO.....', '.OOOOOOO....', 'OO  OOOO....', 'OO  OOOOS...', 'OOOOOOOOS...', '...OOOOOOS..', '.OOOOOOOOS.O', '...OOOOOOOOO', '...OOOOOOOO.', '...OOOOOOO..', '...OO..OO...', '..OOO.OOO...'],
    farRuns: ['..OOOOO.....', '.OOOOOOO....', 'OO  OOOO....', 'OO  OOOOS...', 'OOOOOOOOS..O', '...OOOOOOS.O', '.OOOOOOOOSOO', '...OOOOOOOO.', '...OOOOOOO..', '..OOOOOOOO..', '.OO.....OO..', '.O.......OO.'],
    star: ['.YY.', 'YYYY', 'YYYY', '.YY.'],
    meteor: ['......FF..', '.FFFFFF.FF', 'YYYYFFFF..', 'YYYYFF..FF', 'YYYYFFFF..', 'YYYYFFFF.F', '.FFFFF.FF.', '......F...'],
    fire: FIRE,
    fireOver: [...FIRE].reverse(),
    sparks: ['FF......FF....FF......FF....', 'FF......FF....FF......FF..FF', '..........................FF', '............................', 'FF........................FF', 'FF........................FF', '............................', '............................', '..FF....................FF..', '..FF....FF........FF....FF..', '........FF........FF........', '............................'],
    wifi: [
      '.....WWWWWWWWWW.....',
      '..WWWWWWWWWWWWWWWW..',
      'WWWWW..........WWWWW',
      'WW....WWWWWWWW....WW',
      '....WWWWWWWWWWWW....',
      '...WWWW......WWWW...',
      '....W...WWWW...W....',
      '......WWWWWWWW......',
      '......WW....WW......',
      '....................',
      '........WWWW........',
      '........WWWW........',
    ],
    wifiFar: ['...WWWWWW...', '.WWW....WWW.', 'WW..WWWW..WW', '...WW..WW...', '............', '.....WW.....', '.....WW.....', '............'],
    wifiFarther: ['.WWWW.', 'W....W', '..WW..', '..WW..'],
    twoBars: run().signal.map(row => `${row.slice(0, 5)}......`),
    /** A real one. */
    pebble: ['......FF', '....FFFF', '...FFFF.', '..FFFF..', '.DD.....', 'DDDD....', 'DDDD....', '.DD.....'],
    stone: ['....', '.DD.', 'DDDD', 'DDDD'],
    bang: ['Y..Y..Y', '.Y...Y.', 'YY...YY', '.Y...Y.'],
  } satisfies Special['props']
})

type Name = keyof ReturnType<typeof props>
/** Counted over the whole frame, with the two dots of room on both its sides. */
const at = (name: Name, x = 0, y = 4): Placed => [name, x - 2, y]
/** The floor runs on with the beat. */
const shown = (beat: number, ms: number, ...over: Placed[]): SceneStep => ({ isGone: true, over: [at(FLOORS[beat % FLOORS.length]!, 0, 20), ...over], ms })

/** A meteor comes down, as it did on the others. It has it all: the running, the fire, the end. But it is the sign of a network, and flies past. */
export const ENCORE: Special = {
  palette: { F: '#ff6a3a', Y: '#ffe06a' },
  props,
  steps: () => [
    shown(0, 120, at('looks')),
    shown(0, 160, at('glances'), at('star', 24, 0)),
    shown(0, 160, at('stares'), at('meteor', 20, 0)),
    shown(0, 120, at('gasps'), at('meteor', 18, 0)),
    // They all know how this ends.
    shown(0, 160, at('far', 2, 12), at('meteor', 18, 0)),
    shown(1, 80, at('farRuns', 2, 12), at('fire', 14, -2)),
    shown(2, 80, at('far', 2, 12), at('fireOver', 10, 0)),
    shown(3, 80, at('flees'), at('fire', 22, 0)),
    shown(4, 80, at('fleesOn'), at('fireOver', 20, 4)),
    shown(5, 80, at('flees'), at('fire', 18, 4)),
    shown(6, 80, at('fleesOn'), at('fireOver', 16, 0)),
    shown(7, 80, at('flat', 0, 12), at('fire', 10, 0)),
    shown(7, 80, at('flatter', 0, 12), at('fireOver', 4, 0)),
    shown(7, 80, at('flatter', 2, 12), at('fire', 0, 0)),
    shown(7, 80, at('flatter', 0, 12), at('fireOver', 0, 0)),
    // The fire goes out.
    shown(7, 120, at('flatter', 0, 12), at('sparks'), at('wifi', 4, 0)),
    shown(7, 320, at('flat', 0, 12), at('wifi', 4, 0)),
    shown(7, 160, at('perks', 0, 8), at('wifi', 2, -4)),
    shown(7, 160, at('reaches'), at('signal', 17, 0)),
    shown(7, 120, at('cheers', 0, 0), at('signal', 17, 0)),
    shown(7, 120, at('reaches'), at('signal', 17, 0)),
    // It does not stop.
    shown(7, 120, at('far', 14, 12), at('wifi', -2, 0)),
    shown(8, 100, at('farRuns', 12, 12), at('wifiFar', 2, 0)),
    shown(9, 100, at('far', 12, 12), at('wifiFarther', 2, 0)),
    shown(10, 100, at('farRuns', 10, 12), at('wifiFarther', -2, 0)),
    shown(11, 200, at('far', 10, 12)),
    shown(11, 160, at('loses'), at('twoBars', 20, 0)),
    shown(11, 160, at('sits')),
    shown(11, 240, at('droops')),
    // And then a real one.
    shown(11, 80, at('droops'), at('pebble', 20, 0)),
    shown(11, 80, at('sits'), at('pebble', 14, 0)),
    shown(11, 160, at('struck'), at('stone', 12, 0), at('bang', 18, 0)),
    shown(11, 80, at('struck', 2), at('stone', 2, 4)),
    shown(11, 240, at('inspects', 2), at('stone', 0, 20)),
    { ms: 200 },
  ],
}
