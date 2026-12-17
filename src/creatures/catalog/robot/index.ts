import { createCreature } from '../../model/recipe'
import type { HalfRows } from '../../model/recipe'
import { ABOUT } from './about'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { SPECIAL } from './special'

/** The lamp on its antenna, not lit. */
const LAMP_OFF: HalfRows = {
  0: '..........OO',
  1: '..........OO',
}

/** The screen goes dark as well: its frame is gone, and only a line of the eyes is left. */
const SCREEN_OFF: HalfRows = {
  ...LAMP_OFF,
  5: '.O..........',
  6: '.O..........',
  7: 'OO..........',
  8: 'OO..........',
  9: 'OO..........',
  10: 'OO..........',
  11: '.O..........',
}

/** A bar that fills while it starts, a quarter on each step. */
const BAR_STARTS: HalfRows = { 11: '.O.V......M.' }
const BAR_FULL: HalfRows = { 11: '.O.V......MM' }

export default createCreature({
  id: 'robot',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    'Dry service reports. In half of your lines a feeling is a setting with a percent, a level, or on and off, and then it leaks out in a few words. In the others, take a saying literally.',
  palette: {
    O: '#4ec3d0', // tin
    P: '#ff9a4c', // belly plate
    V: '#e9edf2', // frame of the screen
    E: '#ffe066', // eyes and mouth, lit on the same screen
    M: '#ffe066',
    A: '#ff5a5a', // lamp
  },
  half: [
    '..........AA',
    '..........AA',
    '...........O',
    '..OOOOOOOOOO',
    '.O..........',
    '.O...VVVVVVV',
    '.O.VV.......',
    'OO.V........',
    'OO.V........',
    'OO.V........',
    'OO.V........',
    '.O.V........',
    '..OOOOOOOOOO',
    '.........O..',
    '....OOOOOOOO',
    '..OOO.......',
    'PPP.O.PPPPPP',
    'P.P.O.P.PP.P',
    'P.P.O.PPPPPP',
    '....OO......',
  ],
  eye: { x: 6, y: 8 },
  mouthRow: 9,
  gait: 'walk',
  // One arm and the foot under it are up.
  step: {
    12: 'P.OOOOOOOOOO',
    13: 'PP.......O..',
    14: 'PP..OOOOOOOO',
    15: '..OOO.......',
    16: '....O.PPPPPP',
    17: '....O.P.PP.P',
    18: '..OOO.PPPPPP',
    19: '............',
  },
  menu: MENU,
  lines: LINES,
  foodIcon: '🔋',
  rarity: 5,
  nature: {
    stats: { debugger: 100, motivation: 75, roastMaster: 15, talker: 70, energy: 70, courage: 70 },
    bonus: { debugger: 40 },
    likes: 'tests',
    dislikes: 'design',
    favourite: 'battery',
  },
  // The lamp blinks and the screen goes out. Then it starts again: a bar fills, and the eyes are tried out.
  signature: [
    { left: LAMP_OFF, right: LAMP_OFF, ms: 250 },
    { ms: 250 },
    { left: LAMP_OFF, right: LAMP_OFF, ms: 250 },
    { left: SCREEN_OFF, right: SCREEN_OFF, eyes: 'closed', ms: 1100 },
    { left: { ...LAMP_OFF, ...BAR_STARTS }, right: LAMP_OFF, eyes: 'closed', ms: 400 },
    { left: { ...LAMP_OFF, ...BAR_FULL }, right: LAMP_OFF, eyes: 'closed', ms: 400 },
    { left: BAR_FULL, right: BAR_FULL, eyes: 'closed', ms: 400 },
    { eyes: 'left', ms: 300 },
    { eyes: 'right', ms: 300 },
    { eyes: 'smiling', ms: 700 },
  ],
  special: SPECIAL,
  reactions: REACTIONS,
  squashRow: 2, // the antenna: the rest is made of tin
  // It receives something.
  twitch: {
    0: '...O..O...AA',
    1: '..O..O....AA',
    2: '...O..O....O',
  },
  // The lamp is out and has sunk, the body hangs from the neck, and a tear runs over the chin.
  sad: {
    0: '............',
    1: '..........OO',
    2: '..........OO',
    10: 'OO.V.......M',
    11: '.O.V......M.',
    12: '..OOOO..OOOO',
    13: '.........O..',
    14: '.........O..',
    15: '..OOO....O..',
  },
})
