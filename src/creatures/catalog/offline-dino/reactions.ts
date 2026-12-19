import { once } from '../../model/late'
import { at, BEATEN, DROOP, POSES } from './special'
import type { Grid } from '../../model/creature'
import type { Reactions } from '../../model/reactions'

/** It stood by the dino in the end, so it wears the armband. */
const MOURNER: Grid = [
  '........GGGGGG..........',
  '.......G  GG  G.........',
  '.......G  GG  G.........',
  '..GGG..G      G.........',
  '.G   G.G  GG  G..GGG....',
  '.G G G.G  GG  G.G   G...',
  '.G   GGG      G.G G G...',
  '.G G      GG  G.G   G...',
  '.G    RRRRRRRRRRG G G...',
  '..GG  RRRRRRRRRRG   G...',
  '....GGRRRRRRRRRR  G G...',
  '......RRRRRRRRRR    G...',
  '.......G  GG  RR G G....',
  '.......G  GG  RRRG......',
  '.......G      RRRR......',
  '.......G  GG  GRRR......',
  '.......G  GG  G.........',
  '.......G      G.........',
  '....GGGG  GG  GGGG......',
  '..GGGGGGGGGGGGGGGGGG....',
]
const BAND: Grid = ['RRRRRRRRRR..', 'RRRRRRRRRR..', 'RRRRRRRRRR..', 'RRRRRRRRRR..', '........RR..', '........RRR.', '........RRRR', '.........RRR']

const props = once(() => ({
  ...POSES(),
  bar: ['WW', 'WW', 'WW', 'WW'],
  band: BAND,
  bare: MOURNER.map(row => row.replace(/R+/, run => ' '.repeat(run.length))),
  crumbs: ['', '..G...G.', 'G..GG..G', '.GG..GG.'],
} satisfies Reactions['props']))

export const REACTIONS: Reactions = {
  palette: { R: '#e0607e' },
  burst: {
    palette: { W: '#f4f7ff', G: '#58c45c', S: '#ff9a3d', B: '#4aa8ff', R: '#ff6fa8' },
    // A cactus, and a cloud.
    bits: [['.GG..', '.GG.G', 'GGGGG', 'G.GG.', '..GG.'], ['..WW..', '.W..W.', 'W....W', 'WWWWWW']],
    way: 'rain',
  },
  hurt: () => ({ left: BEATEN(), mouth: 'sad' }),
  grave: MOURNER,
  props,
  risen: () => [
    { isGone: true, over: [['grave', 0, 0]], ms: 240 },
    // The cactus has a signal, of all things.
    { isGone: true, over: [['grave', 0, 0], ['bar', 20, 0]], ms: 160 },
    { isGone: true, over: [['grave', 2, 0], ['bar', 20, 0]], ms: 80 },
    { isGone: true, over: [['grave', -2, 0], ['bar', 20, 0], ['crumbs', 18, 20]], ms: 80 },
    { isGone: true, over: [['grave', 0, -8], at('flat', 0, 12), ['crumbs', -2, 20]], ms: 160 },
    { isGone: true, over: [['bare', 0, -12], at('lies', 0, 12), ['band', 6, 0]], ms: 80 },
    { isGone: true, over: [at('gasps'), ['bare', 14, -16], ['band', -6, -4], ['crumbs', 6, 20]], ms: 80 },
    { isGone: true, over: [at('soars', 0, 0), ['band', -6, 16], ['bar', 20, 0]], ms: 160 },
    { isGone: true, over: [at('glad', 0, 0), ['bar', 20, 0]], ms: 120 },
    { isGone: true, over: [at('flatter', 0, 12), ['bar', 20, 0]], ms: 80 },
    { isGone: true, over: [at('holds'), ['bar', 20, 0]], ms: 240 },
    { isGone: true, over: [at('holds', 2)], ms: 80 },
    { isGone: true, over: [at('gasps')], ms: 160 },
    { left: DROOP(), eyes: 'closed', ms: 200 },
    { eyes: 'left', ms: 120 },
    { ms: 120 },
  ],
}
