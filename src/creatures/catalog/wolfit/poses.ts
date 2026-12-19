import type { Grid } from '../../model/creature'
import type { HalfRows } from '../../model/recipe'

// Poses of the arm, as rows of the left half: its own act, its special scene and its rising take them.
// `C` is the shaker and `P` the shake in it, each on characters of its own.

/** The shaker held at the belly, on its way up. */
export const SHAKER_LOW: HalfRows = {
  16: '.OO..CC.HH',
  17: 'O...CCCCHH',
  18: 'O.O.C..CHH',
  19: 'O.O.CCCCHH',
  20: 'O.WWPPPPKK',
  21: 'O.WWPP.PKK',
  22: '.OWWPP.PKK',
  23: '....PPPP..',
}

/** The shaker shaken, out at the side. */
export const SHAKER_SHAKE: HalfRows = {
  16: '.O.CC.HHHH',
  17: 'O.CCCCHHHH',
  18: 'O.C..CHHHH',
  19: 'O.CCCCHHHH',
  20: 'WWPPPPKKKK',
  21: 'WWPP.PKKKK',
  22: 'WWPP.PKK..',
  23: '..PPPP.K..',
}

/** The shaker at the muzzle, held up by the paw. */
export const SHAKER: HalfRows = {
  12: 'WW...CC...',
  13: '.WWWCCCCMM',
  14: '...WC..C..',
  15: '....CCCCO.',
  16: '.OWWPPPPHH',
  17: 'O.WWPP.PHH',
  18: 'O.WWPP.PHH',
  19: 'O.O.PPPPHH',
  20: 'O..O.KKKKK',
  21: '.OO.KKKKKK',
  22: '....KKKK..',
  23: '....K..K..',
}

// The flexed arm reaches out into the room at the side: its rows are 12 dots, the first two outside the half.
const NO_ARM: HalfRows = {
  18: '.....HHHHHHH',
  19: '.....HHHHHHH',
  20: '......KKKKKK',
  21: '......KKKKKK',
  22: '......KKKK..',
  23: '......K..K..',
}

/** Half way up: the arm out to the side, the fist by the cheek, the bicep only starting. */
export const FLEX_HALF: HalfRows = {
  8: 'WWO.........',
  9: 'WWO.......NN',
  10: 'WWWO......NN',
  11: 'WW.W.......M',
  12: 'OO.......M..',
  13: 'OO........MM',
  14: 'OO.OO.......',
  15: 'OOOOOOHH.HO.',
  16: 'OOOOOOHHHHHH',
  17: '.OOOOOHHHHHH',
  ...NO_ARM,
}

/** The classic flex: the upper arm out, the forearm upright beside the head, the fist by the ear and the bicep bulging on top. */
export const FLEX_UP: HalfRows = {
  4: 'WWW.HHHHHHHH',
  5: 'WWW.HHHHHHHH',
  6: 'WWW.........',
  7: 'WWW.........',
  8: 'OO..........',
  9: 'OO........NN',
  10: 'OO........NN',
  11: 'OO.........M',
  12: 'OO.OO....M..',
  13: 'OO.OOO....MM',
  14: 'OO.OOO......',
  15: 'OOOOOOHH.HO.',
  16: 'OOOOOOHHHHHH',
  17: '.OOOOOHHHHHH',
  ...NO_ARM,
}

/** An ear knocked flat. */
export const EAR_BENT: HalfRows = {
  0: '..........',
  1: '..........',
  2: 'OOOO.O.O.O',
  3: '.WWWOOOO.O',
}

// Poses of its special scene, where it charges power.

/** Knees bent out wide, fists at the hips, ready to charge. */
export const CROUCH: HalfRows = {
  16: '.OOHHHHHHH',
  17: 'O..HHHHHHH',
  18: 'O..HHHHHHH',
  19: '.O.HHHHHHH',
  20: '..WWKKKKKK',
  21: '..WWKKKKKK',
  22: '..KKKKKK..',
  23: '.KK....K..',
  24: '.SSSS.....',
  25: 'S.S.SS....',
  26: 'SSSSSSS...',
  27: 'SSSSSS....',
}

/** Golden: the grey of its outline. */
const golden = (rows: HalfRows): HalfRows => Object.fromEntries(Object.entries(rows).map(([at, row]) => [at, row.replaceAll('O', 'Y')]))

/** The ears golden, standing on end, the inside of them pale. */
const EARS: HalfRows = {
  0: '.YY.......',
  1: '.Y.GY.....',
  2: 'Y.GG.Y.O.O',
  3: 'Y.GGG.OO.O',
}

/**
 * Its fur on end: the ears taller and a spike between them, 8 rows. The first 4 are over its head, in the rows of
 * the hop, so the scene lays them as a prop; the other 4 are the first rows of its pose.
 */
export const FUR_ON_END: Grid = [
  '..Y.......',
  '.YY.......',
  '.Y.Y......',
  'Y..Y......',
  'Y.GGY.....',
  'Y.GGY..Y.Y',
  'Y.GG.Y.Y.Y',
  'Y.GG.YYY.Y',
]

const TOP: HalfRows = Object.fromEntries(FUR_ON_END.slice(4).map((row, at) => [at, row]))

/** Its outline glowing gold, from the headband down. */
const GLOWING: HalfRows = golden({
  4: '.OHHHHHHHH',
  5: '.OHHHHHHHH',
  6: '.O........',
  7: 'O.........',
  8: 'O.........',
  9: 'O.......NN',
  10: 'WO......NN',
  16: '.OOHHHHHHH',
  17: 'O..HHHHHHH',
  18: 'O.OHHHHHHH',
  19: 'O.O.HHHHHH',
  20: 'O.O.KKKKKK',
  23: '.O..K..K..',
})

/** On its way: crouched, the ears gone golden. */
export const CHARGING: HalfRows = { ...CROUCH, ...EARS }
/** Crouched and glowing all over. */
export const CHARGED: HalfRows = { ...GLOWING, ...golden(CROUCH), ...TOP }
/** Upright, glowing, the fists by its sides. */
export const POWER: HalfRows = { ...GLOWING, ...TOP }
/** Cooling down: only the ears are golden still. */
export const COOLING: HalfRows = EARS
