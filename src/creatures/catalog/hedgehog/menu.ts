import type { Dish, Menu } from '../../model/creature'

/** A blackberry on its stalk. */
const BERRY: Dish = {
  id: 'berry',
  palette: { G: '#7cc46a', V: '#9d7bea' },
  grid: [
    '......G.....',
    '.....GG.....',
    '.GGG.GG.GGG.',
    '...GGGGGG...',
    '..VV.VV.VV..',
    '..VV.VV.VV..',
    '.VV.VV.VV.V.',
    '.VV.VV.VV.V.',
    '..VV.VV.VV..',
    '..VV.VV.VV..',
    '...VV.VVV...',
    '....VVVV....',
  ],
}

/** A red one with white spots. */
const MUSHROOM: Dish = {
  id: 'mushroom',
  palette: { R: '#e8575a', W: '#f3ead6' },
  grid: [
    '....RRRR....',
    '..RRRRRRRR..',
    '.RR..RRRRRR.',
    '.RR..RRR..R.',
    'RRRRRRRR..RR',
    'RRRRRRRRRRRR',
    'RR........RR',
    '............',
    '....WWWW....',
    '....W..W....',
    '...W....W...',
    '...WWWWWW...',
  ],
}

const PEAR: Dish = {
  id: 'pear',
  palette: { B: '#a5764d', Y: '#c9d850' },
  grid: [
    '......BB....',
    '.....BB.....',
    '.....BB.....',
    '.....BB.....',
    '....YYYY....',
    '....Y..Y....',
    '...Y....Y...',
    '..Y......Y..',
    '.Y.Y......Y.',
    '.Y.Y......Y.',
    '.Y..YY....Y.',
    '..YYYYYYYY..',
  ],
}

const ACORN: Dish = {
  id: 'acorn',
  palette: { C: '#8f6a48', A: '#e0a45a' },
  grid: [
    '.....CC.....',
    '..CCCCCCCC..',
    '.CC.CC.CC.C.',
    'CCCCCCCCCCCC',
    '.A........A.',
    '.A.A......A.',
    '.A.A......A.',
    '.A........A.',
    '..A......A..',
    '...A....A...',
    '....A..A....',
    '.....AA.....',
  ],
}

export const MENU: Menu = [BERRY, MUSHROOM, PEAR, ACORN]
