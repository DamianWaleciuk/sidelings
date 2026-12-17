import type { Dish, Menu } from '../../model/creature'

/** A pinch of specks, most of them with legs. */
const PLANKTON: Dish = {
  id: 'plankton',
  palette: { G: '#8fd48a', Y: '#e8dc7a' },
  grid: [
    '............',
    'G.G.........',
    '.G......Y.Y.',
    'G.G....YYY..',
    '........Y.Y.',
    '............',
    '....G.......',
    '..GGGGG.....',
    '....G.....G.',
    '...G.G...GGG',
    '.YY.......G.',
    '.YY.........',
  ],
}

/** They only come in threes. */
const MINNOW: Dish = {
  id: 'minnow',
  palette: { F: '#9fc3d9' },
  grid: [
    '.FFF..F.....',
    'F.FFFFF.....',
    '.FFF..F.....',
    '............',
    '......FFF..F',
    '.....F.FFFFF',
    '......FFF..F',
    '............',
    '..FFF..F....',
    '.F.FFFFF....',
    '..FFF..F....',
    '............',
  ],
}

/** A slice of salmon on rice, with a belt of seaweed. */
const SUSHI: Dish = {
  id: 'sushi',
  palette: { S: '#ff8a5c', W: '#ffd9c4', N: '#5f8f6b', R: '#f4f1e6' },
  grid: [
    '............',
    '............',
    '............',
    '..SSNNNNSS..',
    'SSWWNNNNWWSS',
    'SSWWNNNNWWSS',
    'SSWWNNNNWWSS',
    'SSWWNNNNWWSS',
    '.RRRNNNNRRR.',
    'RRRRNNNNRRRR',
    '.RRRNNNNRRR.',
    '............',
  ],
}

/** With a fat straw, and the pearls at the bottom. */
const BUBBLE_TEA: Dish = {
  id: 'bubble-tea',
  palette: { S: '#ff5f93', C: '#e9c9a0', T: '#a0694a' },
  grid: [
    '.......SS...',
    '......SS....',
    '......SS....',
    '......SS....',
    'CCCCCCCCCCCC',
    '.C........C.',
    '.C........C.',
    '.C........C.',
    '.CTT.TT.TTC.',
    '.CTT.TT.TTC.',
    '.C........C.',
    '..TTTTTTTT..',
  ],
}

export const MENU: Menu = [PLANKTON, MINNOW, SUSHI, BUBBLE_TEA]
