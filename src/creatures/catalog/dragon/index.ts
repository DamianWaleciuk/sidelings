import { createCreature } from '../../model/recipe'
import type { HalfRows } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { SPECIAL } from './special'

/** Its tail comes round where the wing was, spiked down its back and with a point like an arrow's. */
const TAIL_UP: HalfRows = {
  6: '.O...HO.......',
  7: '.O....O.......',
  8: 'OOO..OO.......',
  9: 'OOO.O.......N.',
  10: '.O...OO.......',
  11: '.O.....O....NN',
  12: 'OO...OOO..NN..',
  13: '.O..O...O.....',
  14: 'OO..O....OOOOO',
  15: '.OO.O.........',
  16: '..OO......PPPP',
  17: '..OO.OO.......',
}

/** Both wings up, as far as they go. To make room for them the horns stand straight. */
const WINGS_UP: HalfRows = {
  0: 'W.....H.......',
  1: 'WW....H......H',
  2: 'WWW...HH.H..HH',
  3: 'WWWWW.HHHH..HH',
  4: 'WWWWWW..OOOOOO',
  5: 'WWWWWWOO......',
  6: 'WWWWWWO.......',
  7: 'WWWWWWO.......',
  8: 'WWWWWWO.......',
  9: 'W.WWWWO.....N.',
  10: 'W.WW.WOO......',
  11: 'W..W...O....NN',
  12: '.....OOO..NN..',
  13: '....O...O.....',
  14: '....O....OOOOO',
}

/** Something tickles: the nostrils grow. */
const INHALE: HalfRows = {
  ...WINGS_UP,
  8: 'WWWWWWO.....N.',
  9: 'W.WWWWO.....NN',
  11: 'W..W...O......',
  12: '.....OOO....NN',
}

/** It goes off both ways at once, and the wings are forgotten. */
const SNEEZE: HalfRows = {
  6: '.....HO.......',
  7: '......O.......',
  8: 'W....OO.......',
  9: 'WW..O.......NN',
  10: 'WWW..OO.....NN',
  11: 'WWWW...O......',
  12: '.SSS..SSS..SS.',
  13: 'SSSSSSSSSSSSS.',
  14: 'SSSSSSSSSSSS..',
  15: '.SSS.SSS..S...',
}

const DRIFT: HalfRows = {
  6: '.....HO.......',
  7: '......O.......',
  8: '.SS..OO.......',
  9: 'SSSSO.......N.',
  10: 'SSSS.OO.......',
  11: '.SS....O....NN',
  12: '.....OOO..NN..',
  13: 'SS..O...O.....',
  14: 'SS..O....OOOOO',
}

export default createCreature({
  id: 'dragon',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'Speak in the royal we, in the decrees and titles of an old court, and open differently each time. The second half of the line is a small defeat that undoes the first.',
  palette: {
    O: '#35c98e', // scales
    H: '#ffd257', // horns and spikes
    P: '#ffd257', // belly plates
    W: '#d9486e', // wings
    N: '#35c98e', // nostrils and mouth: as the scales, so that no character is shared by two
    M: '#35c98e',
    S: '#c3cbd8', // smoke
  },
  half: [
    '...H..........',
    '..HH.........H',
    '..HH.....H..HH',
    '..HHH...HH..HH',
    '..HHHH..OOOOOO',
    '...HHHOO......',
    'W....HO.......',
    'WW....O.......',
    'WWW..OO.......',
    'WWWWO.......N.',
    'WWWW.OO.......',
    'WWWW...O....NN',
    'WWWW.OOO..NN..',
    'W.WWO...O.....',
    'W.W.O....OOOOO',
    '....O.........',
    '...O......PPPP',
    '...O.OO.......',
    '...OO..O..PPPP',
    '....OOOOOOPPPP',
  ],
  eye: { x: 9, y: 8 },
  mouthRow: 11,
  gait: 'walk',
  step: {
    16: '.OOOO.....PPPP',
    17: 'OOOOO.........',
    18: 'OOOO......PPPP',
    19: 'O.O....OOOPPPP',
  },
  menu: MENU,
  lines: LINES,
  foodIcon: '💎',
  rarity: 5,
  nature: {
    stats: { debugger: 55, motivation: 65, roastMaster: 100, talker: 90, energy: 75, courage: 15 },
    bonus: { roastMaster: 20, talker: 20 },
    likes: 'commit', // one more for the hoard
    dislikes: 'push', // robbery
    favourite: 'treasure-chest',
  },
  // Spreads its wings, all majesty, and then has to sneeze.
  signature: [
    { left: WINGS_UP, right: WINGS_UP, ms: 500 },
    { left: WINGS_UP, right: WINGS_UP, eyes: 'smiling', ms: 900 },
    { left: INHALE, right: INHALE, eyes: 'closed', ms: 500 },
    { left: SNEEZE, right: SNEEZE, eyes: 'closed', ms: 350 },
    { left: DRIFT, right: DRIFT, ms: 500 },
    { left: DRIFT, right: DRIFT, eyes: 'boredLeft', ms: 700 },
  ],
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 15,
  twitch: TAIL_UP,
  // The horns hang, the wings trail and the chin is on the belly.
  sad: {
    0: '..............',
    1: '.............H',
    2: '............HH',
    3: '..HH.....H..HH',
    4: '.HHHHH..OOOOOO',
    5: 'HH..HHOO......',
    6: 'H....HO.......',
    7: '......O.......',
    8: '.....OO.......',
    9: '....O.......N.',
    10: 'W....OO.......',
    11: 'WW.....O......',
    12: 'WWW..OOO....NN',
    13: 'WWWWO..O....N.',
    14: 'WWWWO..O......',
    15: 'W.W.O..O......',
    16: '...O....OOOOOO',
    17: '...O.OO.......',
    18: '...OO..O......',
    19: '....OOOOOOOOOO',
  },
})
