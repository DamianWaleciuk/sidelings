import { createCreature } from '../../model/recipe'
import { ABOUT } from './about'
import { ENCORE } from './encore'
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
    S: '#eef3fc', // polished steel: the visor over it, the gauntlets and the sword
    P: '#4aa8ff', // plume
    G: '#ffd257', // the clasp at the neck and the hilt
    M: '#a9b4c6', // the guard, as there is no mouth to be seen
    E: '#ffe066',
  },
  // A closed dome with a guard from the brow to the chin, the eyes in the dark beside it, and slits in the cheeks.
  half: [
    '......PPPP..',
    '....PPPPPPPP',
    '...PPP..PPPP',
    '...PP....PPP',
    '......OOOOOO',
    '....OOOOOOOO',
    '...OOOOOOOOO',
    '...OO.....OO', // open, as the eyes come down into its characters in bed
    '...OO.....OO',
    '...OO.....OO',
    '...OO.....OO',
    '...OOO....OO',
    '...OOOO...OO',
    '...OOOOOO.OO',
    '...OO.O.O.OO',
    '....O.O.O.OO',
    '.OOO.OOOOOGG',
    'OOOOO.OOOOGG',
    'OO.OO...OOGG',
    'OOOOO.....GG',
  ],
  // A dot away from the guard, so that no look and no smile runs into it.
  eye: { x: 7, y: 9 },
  mouthRow: 12,
  gait: 'walk',
  // One shoulder goes up with the arm, and the gauntlet hangs under it.
  step: {
    13: '.O.OOOOOO.OO',
    14: 'OOOOO.O.O.OO',
    15: 'OOO.O.O.O.OO',
    16: 'OOOOOOOOOOGG',
    17: '.OOOO.OOOOGG',
    18: 'SSSS....OOGG',
    19: 'SSS.......GG',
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
  encore: ENCORE,
  reactions: REACTIONS,
  squashRow: 3, // in the plume: it dips, shoots up, and the steel keeps to its characters
  twitch: { 0: '.PPPPPP.....', 1: 'PPPPPPPPPPPP', 2: 'PP.....PPPPP', 3: '........PPPP' },
  // The plume hangs down on both sides, the shoulders too, and the cheeks are open for the tear.
  sad: {
    0: '............',
    1: '............',
    2: '....PPPPPPPP',
    3: '..PPPP..PPPP',
    4: '.PPP..OOOOOO',
    5: '.PP.OOOOOOOO',
    6: '.PP.OOOOOOOO',
    7: '..P.OO....OO',
    12: '...OOO....OO',
    13: '...OOO....OO',
    14: '....OO....OO',
    15: '....OO....OO',
    16: '.....OOOOOGG',
    17: '.OOO..OOOOGG',
    18: 'OOOOO...OOGG',
    19: 'OO.OO.....GG',
  },
})
