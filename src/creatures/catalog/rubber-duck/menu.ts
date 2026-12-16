import type { Dish, Menu } from '../../model/creature'

/** A big one, and two that got away. */
const BUBBLE: Dish = {
  id: 'bubble',
  palette: { B: '#7fd3f0' },
  grid: [
    '.........B..',
    '........B.B.',
    '..BBBB...B..',
    '.B....B.....',
    'B..BB..B....',
    'B.B....B....',
    'B.B....B....',
    'B......B..B.',
    '.B....B..B.B',
    '..BBBB....B.',
    '............',
    '............',
  ],
}

/** A thick bar with a stamp on it, and the first foam. */
const SOAP: Dish = {
  id: 'soap',
  palette: { F: '#dff3fb', S: '#e79ac7' },
  grid: [
    '.........F..',
    '..FF....F.F.',
    '.F..F....F..',
    '..FF..F.....',
    '..SSSSSSSS..',
    '.S........S.',
    'S..SSSSSS..S',
    'S..........S',
    'S..........S',
    '.S........S.',
    '..SSSSSSSS..',
    '............',
  ],
}

/** A slice, for throwing into ponds. */
const BREAD: Dish = {
  id: 'bread',
  palette: { C: '#c98a4b', W: '#f3dfb0' },
  grid: [
    '............',
    '..CCCCCCCC..',
    '.C........C.',
    'C..........C',
    'C...W......C',
    '.C.....W..C.',
    '..C......C..',
    '..C..W...C..',
    '..C......C..',
    '..C......C..',
    '..CCCCCCCC..',
    '............',
  ],
}

/** More pea than soup, and still hot. */
const PEA_SOUP: Dish = {
  id: 'pea-soup',
  palette: { A: '#aab4c4', G: '#8fca5a', W: '#dfe7f2' },
  grid: [
    '....A...A...',
    '...A...A....',
    '....A...A...',
    '............',
    '..GG.GG.GG..',
    '.G..G..G..G.',
    'GGGGGGGGGGGG',
    '............',
    'WWWWWWWWWWWW',
    '.W........W.',
    '..WW....WW..',
    '....WWWW....',
  ],
}

export const MENU: Menu = [BUBBLE, SOAP, BREAD, PEA_SOUP]
