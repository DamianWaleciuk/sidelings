import { both, mirrored } from '../../model/scene'
import { water } from './special'
import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** The cheeks full of air. */
const PUFFED: HalfRows = { 4: 'HO........', 5: 'HO........', 6: 'HO........', 7: 'HO........', 8: 'O.......NN', 9: 'O....NNNNN', 10: 'O.....NNNN', 11: '.OO.......' }
/** Drawn out thin, by going up fast. */
const THIN: HalfRows = { 1: '....HHHHHH', 2: '...HH.....', 3: '...H......', 4: '.HHO......', 5: '.HHO......', 6: '.HHO......', 7: '.HHO......', 8: '...O....NN', 9: '...O..NNNN', 10: '....O..NNN', 11: '...O......', 12: '..OOOOOOOO', 13: '..OO.OOOOO', 14: '..OOO..OOO', 15: '...OOOOOOO' }
/** Pressed flat against the water that will not let it in. */
const FLAT: HalfRows = { 0: '..........', 1: '..........', 2: '....HHHHHH', 3: '..HHH.....', 4: 'HHO.......', 8: 'HHO.....NN', 9: '.O..NNNNNN', 10: 'OO....NNNN', 11: 'O.........' }
/** A wing up, to point or to wave. */
const WING_UP: HalfRows = { 6: 'O.HHO.......', 7: 'OOHHO.......', 8: 'OOO.O.....NN', 9: 'OOO.O..NNNNN', 10: 'OOOO.O..NNNN', 11: '.OOOO.......', 12: '..OOOOOOOOOO', 13: '...OOOOOOOOO' }
const WING_OUT: HalfRows = { 9: 'OO..O..NNNNN', 10: 'OOOO.O..NNNN', 11: 'OOOOO.......', 12: '.OOOOOOOOOOO', 13: '...OOOOOOOOO' }

/** From below the bug is nothing but eyes. */
const FACE: Grid = [
  'ZZ..........', '.ZZ.........', '...ZZ.......', '.....Z......', '....ZZZZZZZZ', '..ZZZZZZZZZZ', '.ZZZZZZZZZZZ', '.ZZZZZZZZZZZ', 'ZZZZWWWWZZZZ', 'ZZZZW..WZZZZ', 'ZZZZW..WZZZZ', 'ZZZZWWWWZZZZ',
  'ZZZZSSZZZZZZ', '.ZZZSSZZZ..Z', '.ZZZSSZZ.ZZ.', '..ZZZZZZZZZZ', 'ZZ..ZZZZZZZZ', 'Z.ZZ..ZZZZZZ', 'Z.Z..ZZ..ZZZ', '..Z..Z......',
]
const props = () => ({
  sea: ['....................', ...water(6).slice(1)],
  shallow: water(4).map(row => row.replaceAll('.', ' ')),
  deep: water(8).map(row => row.replaceAll('.', ' ')),
  splash: ['..S....S....S....S..', 'S....S...SS...S....S', '.SS.SSS.SSSS.SSS.SS.', 'SSSSSSSSSSSSSSSSSSSS'],
  drops: ['S........S.........S', '.....S........S.....', '', '..S.........S....S..'],
  bubbles: ['..WW....', '..WW....', '', '', '......WW', '......WW', '', '', 'WW......', 'WW......'],
  anchor: ['..AAAA..', '..A..A..', '..AAAA..', '...AA...', '.AAAAAA.', '...AA...', 'A..AA..A', 'AAAAAAAA', '.AAAAAA.'],
  bug: ['Z..........Z', '.Z..ZZZZ..Z.', '..ZZZZZZZZ..', '..ZZZZZZZZ..', 'Z.Z..ZZ..Z.Z', '.ZZ..ZZ..ZZ.', 'Z.ZZZZZZZZ.Z', '.Z.Z.ZZ.Z.Z.'],
  wingsUp: ['WWWW.Z....Z.WWWW', 'WWWWW.ZZZZ.WWWWW', '.WWWZZZZZZZZWWW.', '..WWZZZZZZZZWW..', '....Z..ZZ..Z....', '....Z..ZZ..Z....', '....ZZZZZZZZ....', '....Z.Z..Z.Z....'],
  wingsDown: ['.....Z....Z.....', '......ZZZZ......', '....ZZZZZZZZ....', '..WWZZZZZZZZWW..', '.WWWZ..ZZ..ZWWW.', 'WWWWZ..ZZ..ZWWWW', 'WWW.ZZZZZZZZ.WWW', '....Z.Z..Z.Z....'],
  far: ['WW.ZZ.WW', '.WWZZWW.', '..ZZZZ..', '...ZZ...'],
  small: ['Z......Z', '.Z.ZZ.Z.', '..ZZZZ..', '.ZZZZZZ.', '.Z.ZZ.Z.', '.Z.ZZ.Z.', '.ZZZZZZ.', 'Z.Z..Z.Z'],
  // Under water, from the side.
  surface: ['SSSS.SSSSSS.SSSSS.SS', '....S......S.....S..'],
  bed: ['......DDDD..........', 'DDDDDDDDDDDDDD.DDDDD', 'DDDDDDDDDDDDDDDDDDDD', 'DDDDDDDDDDDDDDDDDDDD'],
  diver: ['...HHHH.......', '..HOOOOO......', '..HO..OO......', '..HO..OONNN...', '..HHOOOONNNN..', '...OOOOOO.....', 'O..OOOOOOOO...', 'OOOOOOOOOOOO..', 'OOOOOOOOOOOO..', '.OOOOOOOOOO...'],
  face: mirrored(FACE),
} satisfies Special['props'])

const SEA: Placed = ['sea', 0, 14]
const SHALLOW: Placed = ['shallow', 0, 16]
const SPLASH: Placed = ['splash', 0, 10]
const below = (over: readonly Placed[], ms: number): SceneStep => ({ isGone: true, over: [['surface', 0, 0], ['bed', 0, 16], ...over], ms })

/** Dives after a bug, though rubber floats. An anchor takes it down, it hears the bug out, and lets it go. */
export const ENCORE: Special = {
  palette: { A: '#9aa4bf', Z: '#ff5d6c', D: '#a8895c' },
  props,
  steps: () => [
    { eyes: 'left', lift: -4, over: [SHALLOW, ['wingsUp', -8, 0]], ms: 120 },
    { eyes: 'open', lift: -4, over: [SHALLOW, ['wingsDown', 2, 0]], ms: 120 },
    // Its wings give out.
    { eyes: 'right', lift: -4, over: [SHALLOW, ['bug', 12, 4]], ms: 120 },
    { eyes: 'right', lift: -4, over: [['splash', 8, 12], SHALLOW], ms: 160 },
    { ...both(PUFFED), eyes: 'closed', lift: 4, over: [SEA], ms: 160 },
    { ...both(THIN), eyes: 'closed', lift: 4, over: [SEA], ms: 80 },
    { ...both(FLAT), eyes: 'closed', lift: -4, over: [SPLASH, SEA], ms: 100 },
    { ...both(THIN), eyes: 'open', lift: 4, over: [['drops', 0, 0], SHALLOW], ms: 160 },
    { ...both(PUFFED), eyes: 'closed', over: [SEA], ms: 80 },
    { ...both(FLAT), eyes: 'closed', lift: -8, over: [SPLASH, SEA], ms: 100 },
    { ...both(THIN), eyes: 'closed', lift: 4, over: [['drops', 0, 0, 'flip'], SHALLOW], ms: 100 },
    { eyes: 'boredLeft', over: [SEA], ms: 200 },
    // It has thought about it.
    { left: WING_UP, eyes: 'smiling', lift: 4, over: [SHALLOW, ['anchor', 6, 11]], ms: 240 },
    { ...both(PUFFED), eyes: 'open', lift: -4, over: [SEA], ms: 120 },
    { eyes: 'open', lift: -8, over: [['deep', 0, 12]], ms: 120 },
    { isGone: true, over: [['deep', 0, 12], ['bubbles', 6, 2]], ms: 160 },
    below([['bug', 8, 9], ['diver', -4, -4], ['anchor', 2, 5]], 120),
    below([['bug', 8, 9], ['diver', -4, 0], ['anchor', 2, 9]], 120),
    { isGone: true, over: [['face', -2, 0]], ms: 240 },
    { ...both(PUFFED), eyes: 'open', over: [['bubbles', -2, 0]], ms: 160 },
    { eyes: 'smiling', over: [['bubbles', 14, 0, 'flip']], ms: 200 },
    below([['diver', -2, 4], ['bug', 10, 8]], 120),
    below([['anchor', 10, 9], ['diver', 0, 4], ['bug', 2, -4]], 100),
    { ...both(THIN), eyes: 'closed', lift: -4, over: [['bug', 4, 0], ['splash', 0, 12], SHALLOW], ms: 100 },
    { eyes: 'smiling', lift: -4, over: [['bug', 4, 0], SHALLOW], ms: 200 },
    // Off you go.
    { left: WING_OUT, eyes: 'open', lift: -4, over: [['wingsUp', 2, 0], SHALLOW], ms: 100 },
    { left: WING_UP, eyes: 'open', lift: -4, over: [['wingsDown', 2, -4], SHALLOW], ms: 100 },
    { left: WING_UP, eyes: 'right', over: [['far', 14, 0], SEA], ms: 100 },
    { left: WING_OUT, eyes: 'right', over: [['far', 18, -2], SEA], ms: 100 },

    { left: WING_OUT, eyes: 'smiling', over: [SHALLOW], ms: 160 },
    // Word gets round.
    { eyes: 'left', lift: -4, over: [SHALLOW, ['small', -2, 0]], ms: 140 },
    { eyes: 'right', lift: -4, over: [SHALLOW, ['small', -2, 0], ['small', 14, 0]], ms: 140 },
    { lift: -4, over: [SHALLOW, ['small', -2, 0], ['small', 6, 0], ['small', 14, 0]], ms: 240 },
    { left: WING_OUT, eyes: 'smiling', over: [SHALLOW, ['far', -2, 0], ['far', 6, -2], ['far', 14, 0]], ms: 120 },
    { eyes: 'closed', over: [SHALLOW], ms: 80 },
    { ms: 160 },
  ],
}
