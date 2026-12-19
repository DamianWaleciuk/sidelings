import { createCreature } from '../../model/recipe'
import { ABOUT } from './about'
import { LINES } from './lines'
import { MENU } from './menu'
import { PERSONALITY } from './personality'
import { REACTIONS } from './reactions'
import { SIGNATURE, SPECIAL } from './special'

export default createCreature({
  id: 'code-knight',
  about: ABOUT,
  personality: PERSONALITY,
  manner:
    "First a grand praise of three words, then always 'but', and how it would have done that better. The 'but' wanders, or gets lost and is fetched. Never thee or thou, never a numbered list.",
  palette: {
    O: '#a9b4c6', // armour
    S: '#eef3fc', // polished steel: the visor, the gauntlets and the sword
    P: '#4aa8ff', // plume
    G: '#ffd257', // the coat of arms and the hilt
    M: '#eef3fc', // a bar of the grille, as there is no mouth to be seen
    E: '#ffe066',
  },
  half: [
    '.......PP..P',
    '.....PPPP.PP',
    '....PP.PPPPP',
    '....P...PPPP',
    '......OOPPPP',
    '.....OOO.PPP',
    '....OOOOOOPP',
    '....OO......',
    '....OO......',
    '....OO......',
    '....OO......',
    '....OO......',
    '....SSSSSSSS',
    '.OO.SS.S.S..',
    'OOOO.S.S.S..',
    'O.OO..SSSS..',
    'O.OOO.OO....',
    'OOOOOO......',
    'OO.OOO..GGGG',
    '.OOOOO...GGG',
  ],
  eye: { x: 8, y: 9 },
  mouthRow: 13,
  gait: 'walk',
  // One shoulder goes up with the arm, and the gauntlet hangs under it.
  step: {
    12: '.OO.SSSSSSSS',
    13: 'OOOOSS.S.S..',
    14: 'O.OO.S.S.S..',
    15: 'O.OO..SSSS..',
    16: 'OOOOO.OO....',
    17: '.OO.........',
    18: 'SSSS....GGGG',
    19: 'SSS......GGG',
  },
  menu: MENU,
  lines: LINES,
  foodIcon: '🍗',
  rarity: 4,
  nature: {
    stats: { debugger: 100, motivation: 55, roastMaster: 90, talker: 75, energy: 35, courage: 15 },
    bonus: { debugger: 20, roastMaster: 20 },
    likes: 'refactor', // at last somebody tidies up
    dislikes: 'rush', // armour is not made to run in
    favourite: 'mutton',
  },
  signature: SIGNATURE,
  special: SPECIAL,
  reactions: REACTIONS,
  squashRow: 5, // in the dome, so that the eyes keep to their characters
  twitch: { 0: '....PPP....P', 1: '..PPPPPPP.PP', 2: '.PPP.PPPPPPP', 3: '.PP.....PPPP' },
  // The plume has no wind in it, the shoulders hang and the visor is open for the tear.
  sad: {
    0: '............',
    1: '............',
    2: '...PPPP.PPPP',
    3: '.PPPP.PPPPPP',
    4: '.PP...OOPPPP',
    5: '.P...OOO.PPP',
    12: '....SSSS....',
    13: '....SS.S....',
    14: '.OO.SS.S....',
    15: 'OOOO..SS....',
    16: 'O.OO..OO....',
    17: 'O.OOO.......',
    18: 'OOOOOO..GGGG',
    19: 'OO.OOO...GGG',
  },
})
