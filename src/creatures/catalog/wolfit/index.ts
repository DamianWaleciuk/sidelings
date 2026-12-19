import { createCreature } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { FLEX_HALF, FLEX_UP, SHAKER, SHAKER_LOW, SHAKER_SHAKE } from './poses'
import { REACTIONS } from './reactions'
import { SPECIAL } from './special'

export default createCreature({
  id: 'wolfit',
  about: ABOUT,
  personality: PERSONALITY,
  manner: 'Talk like a cheerful coach between sets: short bursts, a count of reps, and every line ends with one small move to do right now.',
  palette: {
    O: '#9aa0bc', // grey fur, the outline
    P: '#c99a6b', // the shake
    C: '#f2557a', // the lid of the shaker
    W: '#ecebf4', // white fur
    H: '#2f7cf0', // headband and hoodie
    K: '#4a5584', // shorts
    S: '#2f7cf0', // shoes
    N: '#e8e8f0', // nose
    M: '#e8e8f0', // mouth, in the character of the nose
  },
  accent: '#2f7cf0', // its blue, not the grey of the fur
  // The tallest of all, 28 rows, by the owner's decision of 2026-12-18. Long arms, three dots, for the bicep.
  half: [
    '.OO.......',
    '.O.WO.....',
    'O.WW.O.O.O',
    'O.WWW.OO.O',
    '.OHHHHHHHH',
    '.OHHHHHHHH',
    '.O........',
    'O.........',
    'O.........',
    'O.......NN',
    'WO......NN',
    '.W.......M',
    'WW.....M..',
    '.WWW....MM',
    '...WW.....',
    '...HHH.HO.',
    '.OOHHHHHHH',
    'O..HHHHHHH',
    'O.OHHHHHHH',
    'O.O.HHHHHH',
    'O.O.KKKKKK',
    'WWW.KKKKKK',
    'WWW.KKKK..',
    '.O..K..K..',
    '....SSSS..',
    '...S.S.SS.',
    '..SSSSSSS.',
    '..SSSSSS..',
  ],
  eye: { x: 4, y: 8 },
  mouthRow: 11, // right under the nose
  gait: 'walk',
  // One shoe off the ground by two dots.
  step: {
    24: '...SSSSSS.',
    25: '..SSSSSSS.',
    26: '..........',
    27: '..........',
  },
  menu: MENU,
  lines: LINES,
  foodIcon: '🥤',
  rarity: 3,
  // Motivation and energy are who it is; a roast is not in it. Three stars, debugger and motivation are as the owner chose on 2026-12-18; the rest keeps it 80 points from the octopus.
  nature: {
    stats: { debugger: 65, motivation: 90, roastMaster: 0, talker: 40, energy: 80, courage: 65 },
    bonus: { motivation: 20, energy: 20 },
    likes: 'push',
    dislikes: 'lateNight',
    favourite: 'shake',
  },
  // Its own act: a look about, the shaker shaken and sipped, then a bicep, a wink and both biceps.
  signature: [
    { eyes: 'boredRight', ms: 400 },
    { left: SHAKER_LOW, eyes: 'smiling', ms: 250 },
    { left: SHAKER_SHAKE, eyes: 'smiling', ms: 100 },
    { left: SHAKER_LOW, eyes: 'smiling', ms: 100 },
    { left: SHAKER_SHAKE, eyes: 'smiling', ms: 100 },
    { left: SHAKER_LOW, eyes: 'smiling', ms: 100 },
    { left: SHAKER, eyes: 'closed', ms: 300 },
    { left: SHAKER, eyes: 'smiling', ms: 300 },
    { left: SHAKER_LOW, eyes: 'smiling', ms: 250 },
    { right: FLEX_HALF, ms: 150 },
    { right: FLEX_UP, eyes: 'smiling', ms: 500 },
    { right: FLEX_UP, eyes: 'wink', ms: 300 },
    { left: FLEX_HALF, right: FLEX_UP, eyes: 'smiling', ms: 150 },
    { left: FLEX_UP, right: FLEX_UP, eyes: 'smiling', ms: 700 },
    { left: FLEX_HALF, right: FLEX_HALF, eyes: 'smiling', ms: 150 },
    { ms: 200 },
  ],
  special: SPECIAL,
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 18, // plain sides of the hoodie
  // The chin and the collar step aside for the tear, which has the character under the eye to itself.
  sad: {
    14: '...W......',
    15: '...H...HO.',
  },
})
