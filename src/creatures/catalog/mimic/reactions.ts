import { once } from '../../model/late'
import { mirrored } from '../../model/scene'
import { at, chest, claim, CREEPS, poses, shown } from './special'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Reactions } from '../../model/reactions'

/** On this side the lid is stove in, and two teeth are out. */
const DENTED: HalfRows = {
  0: '..............',
  1: '......GGGOOOOO',
  2: '..OO.GG.......',
  3: 'OO..OO..OOOOOO',
  4: 'O....O........',
  5: 'O...O.........',
  6: 'O....O........',
  7: 'OOO.OO......OO',
  8: '......WWWWW...',
  9: '......WWWWW...',
  10: '.......WWW....',
  12: 'O.......W..RRR',
  13: 'O......WWWRRRR',
  14: 'O......WWWRRRR',
  15: 'O..WW..WWWRRRR',
}
/** On this one the corner is torn up, its band has sprung, and a board has come off the box. */
const TORN: HalfRows = {
  0: 'OOO...OOOOOOOO',
  1: 'O..OOOO.......',
  2: 'O.....OOOOOOOO',
  3: '..............',
  4: 'GGGG..........',
  5: 'G..G..........',
  6: 'GG..GG........',
  7: 'GGGG........OO',
  8: 'WW...WW.......',
  9: 'WWW..WWW......',
  10: '.WW...WW......',
  12: '........W..RRR',
  13: '...WWW.WWWRRRR',
  14: 'O..WWW.WWWRRRR',
  15: '.O.WWW.WWWRRRR',
  16: 'OOO.OOOOOORRRR',
  17: '..OO......RRRR',
  18: 'GG........RRRR',
}
/** Shut, with a padlock on a chain. Nothing shows through it. */
const CHAINED: Grid = mirrored([
  '....GGGOOOOOOO', '..GGGG        ', '.OGG     SSSSS', '.O      SSSSSS', 'O       SS    ', 'O       SS    ', 'O       SS    ', 'O       SS    ', ' SS  SS SSSSSS', 'S  SS  SSSSSSS',
  'S  SS  SSSSS  ', ' SS  SS SSSS  ', 'O       SSSSSS', 'O       SSSSSS', 'O       SSSSSS', 'OOOOOOO  SSSSS', 'O             ', 'GG            ', 'GGG           ', 'GGGGOOOOOOOOOO',
])
const PADLOCK: Grid = mirrored(['.SSSSS', 'SSSSSS', 'SS....', 'SS....', 'SSSSSS', 'SSSSSS', 'SSSS..', 'SSSS..', 'SSSSSS', 'SSSSSS', 'SSSSSS', '.SSSSS'])
const LINKS: Grid = ['.SS..SS.', 'S..SS..S', 'S..SS..S', '.SS..SS.']
const KEY: Grid = ['.SS.', 'S..S', 'S..S', '.SS.', '.SS.', '.SSS', '.SS.', '.SSS']

const props = once(() => ({
  links: LINKS,
  padlock: PADLOCK,
  /** The same as its grave, with the padlock not hanging there any more. */
  licks: claim(claim(chest({ gap: 4, eyes: 'right' }), CREEPS().licks), PADLOCK, 10, 12),
  takes: claim(chest({ gap: 8, box: 'toothed', teeth: 'long', eyes: 'wide', tongue: 'half' }), PADLOCK, 10, 8),
  bites: poses().bites,
  chews: poses().chews,
  full: poses().full,
  fullToo: poses().fullToo,
  coughs: claim(chest({ gap: 8, box: 'toothed', teeth: 'long', eyes: 'closed' }), KEY, 14, 12),
  keyed: claim(poses().shut, KEY, 14, 0),
} satisfies Reactions['props']))

/** It is under lock and chain, so it eats the lock. The key it gives back. */
export const REACTIONS: Reactions = {
  palette: { S: '#b3c0d0' },
  burst: {
    palette: { Y: '#ffe14d', W: '#ffffff', R: '#ff4f70', B: '#4da3ff', G: '#62d67a' },
    // A coin somebody has bitten to see if it is real, and the tooth that did it.
    bits: [['.YYY.', 'YY...', 'Y....', 'YY.YY', '.YYY.'], ['WWWWW', 'WWWWW', 'WW.WW', 'W...W']],
    way: 'fountain',
  },
  hurt: { left: DENTED, right: TORN, mouth: 'open' },
  grave: CHAINED,
  props,
  risen: () => [
    shown(200, ['grave', 0, 0]),
    shown(80, ['grave', 2, 0]),
    shown(80, ['grave', -2, 0]),
    shown(80, ['grave', 0, -4]),
    shown(80, ['grave', 0, 0]),
    shown(240, at('licks')),
    shown(120, at('takes'), at('links', -4, 12), at('links', 28, 12)),
    shown(80, at('bites'), at('links', -4, 20), at('links', 28, 20)),
    shown(80, at('chews')),
    shown(80, at('bites')),
    shown(120, at('full')),
    shown(120, at('fullToo')),
    shown(120, at('coughs')),
    shown(200, at('keyed')),
    { lift: 4, ms: 120 },
    { eyes: 'smiling', ms: 160 },
    { ms: 240 },
  ],
}
