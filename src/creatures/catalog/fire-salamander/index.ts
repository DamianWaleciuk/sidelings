import { createCreature } from '../../model/recipe'
import type { HalfRows } from '../../model/recipe'
import { ABOUT } from './about'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { SPECIAL } from './special'

/** The end of its tail swings out from under it and up. */
const TAIL_UP: HalfRows = {
  10: 'OO..O.......',
  11: 'OO.O........',
  12: 'PP.O....PP..',
  13: 'PP.O...PPPP.',
  14: 'PP.O....PP..',
  15: 'PP.O........',
  16: 'OOOO..OOOOPP',
  17: 'OOOOOOOOOOPP',
  18: '.OOOOOOOOOPP',
  19: '..OOOOOOOOPP',
}

/** So far only the carpet has caught. A mug steams at its chest; the handle is on one side only, which has rows of its own. */
const SMOULDER: HalfRows = {
  8: '.O.......W..',
  9: '..OOO.....W.',
  11: '...O....WWWW',
  12: '..O..O..WWWW',
  13: '..OOOOO.WWWW',
  14: '..O..O..WWWW',
  15: '..OOO....WWW',
  16: 'F...G.OOOOPP',
  17: 'F.G..OOOOOPP',
  18: 'FFGG.OOOOOPP',
  19: 'FFGG..OOOOPP',
}
const SMOULDER_RIGHT: HalfRows = {
  ...SMOULDER,
  8: '.O........W.',
  9: '..OOO....W..',
  12: '..O...WWWWWW',
  13: '..OO..W.WWWW',
  14: '..O...WWWWWW',
}

/** Up to the chin, with the body drawn in to leave it room. The mug is at its mouth, and there is no hurry. */
const SIP: HalfRows = {
  6: 'O.......WWWW',
  7: 'O.......WWWW',
  8: 'F.O.....WWWW',
  9: 'F..OOOO.WWWW',
  10: 'FF..OOO.WWWW',
  11: '.F..O....WWW',
  12: 'FFG.O.......',
  13: 'FFG.O.......',
  14: 'FFGGO.......',
  15: 'FFGGO.......',
  16: 'FFGGO.OOOOPP',
  17: 'FFGG.OOOOOPP',
  18: 'FFGG.OOOOOPP',
  19: 'FFGG..OOOOPP',
}
const SIP_RIGHT: HalfRows = {
  ...SIP,
  7: 'O.....WWWWWW',
  8: 'F.O...W.WWWW',
  9: 'F..OO.W.WWWW',
  10: 'FF..O.WWWWWW',
}

/** The mug is down again, and sparks fly past its head. */
const BLAZE: HalfRows = {
  ...SIP,
  0: 'F.....PPPPOO',
  1: '....OOPPPP..',
  2: '.FOO...PP...',
  3: '..O.........',
  4: '.O..........',
  6: 'O........N..',
  7: 'O.........NN',
  8: 'F.O......W..',
  9: 'FF.OO.....W.',
  10: 'FF..O.......',
  11: 'FF..O...WWWW',
  12: 'FFG.O...WWWW',
  13: 'FFG.OOO.WWWW',
  14: 'FFGGO...WWWW',
  15: 'FFGGO....WWW',
}
const BLAZE_RIGHT: HalfRows = {
  ...BLAZE,
  8: 'F.O.......W.',
  9: 'FF.OO....W..',
  12: 'FFG.O.WWWWWW',
  13: 'FFG.O.W.WWWW',
  14: 'FFGGO.WWWWWW',
}

export default createCreature({
  id: 'fire-salamander',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    "Praise the trouble in front of you as a small comfort of home, in the calm voice of somebody showing a flat. The same breath lets slip, as a detail, how bad it really is.",
  palette: {
    O: '#8f86e6', // outline
    P: '#ffd23f', // blotches
    N: '#ff9a7a', // mouth
    M: '#ff9a7a', // mouth
    F: '#ff6b2c', // fire
    G: '#ffb02e', // the hotter part of it
    W: '#e6eef5', // mug and steam
  },
  half: [
    '......PPPPOO',
    '..OOOOPPPP..',
    '.O.....PP...',
    'O...........',
    'O...........',
    'O...........',
    'O........N..',
    '.O........NN',
    '..O.........',
    '...OOO......',
    '....OO......',
    '...OOO......',
    '..OOOO..PP..',
    '..OOOOOPPPP.',
    '..OOO.O.PP..',
    '..OOO.......',
    '.O....OOOOPP',
    'O....OOOOOPP',
    'O....OOOOOPP',
    'OOOO..OOOOPP',
  ],
  eye: { x: 3, y: 4 },
  mouthRow: 8,
  gait: 'walk',
  step: {
    9: 'O.OOO.......',
    10: 'OOO.O.......',
    11: 'OOOO........',
    12: '.OOO....PP..',
    13: '...O...PPPP.',
    14: '...O....PP..',
    15: '...O........',
    16: '...O..OOOOPP',
    17: '....OOOOOOPP',
    18: '.....OOOOOPP',
    19: '......OOOOPP',
  },
  menu: MENU,
  lines: LINES,
  foodIcon: '☕',
  rarity: 4,
  nature: {
    stats: { debugger: 35, motivation: 95, roastMaster: 10, talker: 75, energy: 55, courage: 100 },
    bonus: { motivation: 20, courage: 20 },
    likes: 'lateNight', // the glow is prettier then
    dislikes: 'docs', // they say where the exits are
    favourite: 'coffee',
  },
  // Drinks its coffee while a fire grows round it, and is pleased with both.
  signature: [
    { left: SMOULDER, right: SMOULDER_RIGHT, ms: 900 },
    { left: SIP, right: SIP_RIGHT, eyes: 'closed', ms: 900 },
    { left: BLAZE, right: BLAZE_RIGHT, eyes: 'smiling', ms: 700 },
    { left: SIP, right: SIP_RIGHT, eyes: 'closed', ms: 700 },
    { left: BLAZE, right: BLAZE_RIGHT, eyes: 'smiling', ms: 900 },
  ],
  special: SPECIAL,
  reactions: REACTIONS,
  squashRow: 10,
  twitch: TAIL_UP,
  // The face hangs, and the corners of the mouth with it.
  sad: {
    6: 'O...........',
    7: 'O.........NN',
    8: 'O........N..',
    9: 'O...........',
    10: '.O..........',
    11: '.O..........',
  },
})
