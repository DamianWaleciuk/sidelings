import type { Reactions } from '../../model/reactions'
import { layProps, mirrored } from '../../model/scene'
import type { Placed } from '../../model/scene'
import { pose } from './special'

const props = {
  /** Its sword down to where it goes into the stone, with a feather of the plume tied to it. */
  sword: mirrored(['..........GG', '.........GGG', '..........GG', '..........GG', '.....GGGGGGG', '.....GGGGGGG', '..........GG', '..........GG', '..........SS', '..........SS', '..........SS', '..........SS', '..........SS']),
  feather: ['PP....', 'PPPP..', '.PPPP.', '..PPP.', '...PPP', '....PP'],
  /** The half of the stone on the left; the other one is this turned round. */
  stone: ['.....DDDDD..', '...DDDDDDD..', '..DDDDDDDDD.', '..DDDDDD.DDD', '.DDDDDDDDDDD', '.DDDD.DDDDDD', 'DDDDDDDDDDDD', 'DDDDDDDDDDDD'],
  crumbs: ['.DD.......D........DD...', '....D............D......', 'D..........DD.........D.'],
} satisfies Reactions['props']

/** The sword in its stone, both moved by so many dots. */
const stuck = (x = 0, up = 0): Placed[] => [['sword', x, 4 - up], ['feather', 16 + x, 10 - up], ['stone', x, 16 - up], ['stone', 12 + x, 16 - up, 'flip']]

/** It pulls at its sword until the stone comes along, and gets both back on its helmet. */
export const REACTIONS: Reactions = {
  palette: { D: '#8b7f74' },
  burst: {
    palette: { Y: '#fff07a', G: '#63d98a', R: '#ff5d73', N: '#ff9d3c', V: '#c08bff' },
    bits: [['...GG', '.GGG.', 'GG...', '.GGG.', '...GG'], ['RR...', '.RRR.', '...RR', '.RRR.', 'RR...'], ['..Y..', 'YYYYY', '.YYY.', 'Y...Y']],
    way: 'fan',
  },
  hurt: {
    // The dome is dented,
    left: {
      0: '............', 1: '..........PP', 2: '.....PP.PPPP', 3: '......PPPPPP',
      4: '..OO....PPPP', 5: '.OOOO...PPPP', 6: '..OOOOOOOPPP', 7: '...OO.......',
    },
    // and here the plume is broken, the visor hangs by one hinge and the shoulder is bare.
    right: {
      0: '............', 1: '......PPPPPP', 2: '..PPPPPPPPPP', 3: 'PPPPPP..PPPP', 4: 'PPPP.OOOPPPP', 5: 'PP..OOOOPPPP', 6: 'PP.OOOOOOPPP', 7: 'PP.OO.......',
      8: 'P..OO.......', 9: 'P..OO.......',
      12: '......SSSSSS', 13: '...SSSS.....', 14: '.SSS.S.S....', 15: '.SS.S.SS....', 16: '..OOOOO.....', 17: '............', 18: '.OO...OOGGGG', 19: 'OOOO...OOGGG',
    },
    mouth: 'flat',
  },
  grave: () => layProps(Array<string>(20).fill('.'.repeat(24)), props, [['sword', 0, 0], ['feather', 16, 6], ['stone', 0, 12], ['stone', 12, 12, 'flip']]),
  props,
  risen: () => [
    { isGone: true, over: [['grave', 0, 0]], ms: 200 },
    { isGone: true, over: [['grave', 2, 0]], ms: 80 },
    { isGone: true, over: [['grave', -2, 0]], ms: 80 },
    // Who has left a sword here?
    { ...pose({ plume: 'tall' }), lift: -8, eyes: 'none', over: stuck(), ms: 80 },
    { ...pose({ arms: 'up' }), lift: -4, eyes: 'left', over: stuck(), ms: 160 },
    // Heave, and once more. The stone comes along.
    { ...pose({ plume: 'tall', arms: 'up' }), eyes: 'closed', over: stuck(0, 4), ms: 120 },
    { ...pose({ plume: 'fallen', arms: 'up' }), lift: -4, eyes: 'open', over: stuck(), ms: 80 },
    { ...pose({ plume: 'tall', arms: 'up' }), eyes: 'closed', over: stuck(0, 8), ms: 120 },
    { ...pose({ plume: 'jolted', arms: 'up' }), lift: 4, eyes: 'open', over: stuck(0, 20), ms: 120 },
    { ...pose({ plume: 'swept', arms: 'out' }), eyes: 'open', over: [['crumbs', 0, 0]], ms: 160 },
    // Where are they?
    { ...pose({ plume: 'rest' }), eyes: 'open', over: [['stone', 0, -4], ['stone', 12, -4, 'flip']], ms: 80 },
    { ...pose({ helmet: 'shut', plume: 'fallen', arms: 'out' }), lift: -4, eyes: 'open', over: [['stone', -8, 4], ['stone', 20, 4, 'flip'], ['crumbs', 0, 0]], ms: 120 },
    { ...pose({ helmet: 'shut', plume: 'jolted', arms: 'out' }), eyes: 'open', over: [['stone', -10, 16], ['stone', 22, 16, 'flip'], ['crumbs', 0, 8]], ms: 240 },
    { ...pose({ helmet: 'flung', plume: 'tall', arms: 'hip' }), eyes: 'open', over: [['crumbs', 0, 20]], ms: 120 },
    { ms: 240 },
  ],
}
