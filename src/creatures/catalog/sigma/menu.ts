import type { Dish, Menu } from '../../model/creature'

/** In a tall glass, with more ice than water. */
const ICE_WATER: Dish = {
  id: 'ice-water',
  palette: { W: '#d8f3ff', B: '#5cc0ff' },
  grid: [
    '......BBBB..',
    '......BB....',
    '.W....BB..W.',
    '.W....BB..W.',
    '.W.WWWW...W.',
    '.W.W..W...W.',
    '.W.W..W...W.',
    '.W.WWWWWW.W.',
    '.W...W..W.W.',
    '.W...W..W.W.',
    '.WW..WWWWWW.',
    '..WWWWWWWW..',
  ],
}

/** Counted: three. */
const ALMONDS: Dish = {
  id: 'almonds',
  palette: { A: '#c98a4b' },
  grid: [
    '..A......A..',
    '.AAA....AAA.',
    '.A.AA..AA.A.',
    '.A.AA..AA.A.',
    '.AAAA..AAAA.',
    '..AA....AA..',
    '............',
    '.....AA.....',
    '....AAAA....',
    '....A.AA....',
    '....A.AA....',
    '.....AA.....',
  ],
}

/** Heaped, in a tin as small as a button. */
const CAVIAR: Dish = {
  id: 'caviar',
  palette: { G: '#e0b04a', K: '#7f8fd0' },
  grid: [
    '....KK.KK...',
    '..KK.KK.KK..',
    '.KK.KK.KK.K.',
    '.KKK.KK.KKK.',
    'GGGGGGGGGGGG',
    'G..........G',
    'GGGGGGGGGGGG',
    '.G........G.',
    '.G..GGGG..G.',
    '.G........G.',
    '.GGGGGGGGGG.',
    '............',
  ],
}

/** With a handle, and the light on the glass. */
const MIRROR: Dish = {
  id: 'mirror',
  palette: { F: '#d9a441', S: '#bfe6ff' },
  grid: [
    '...FFFFFF...',
    '..FF....FF..',
    '..F...SS.F..',
    '..F..SS..F..',
    '..F.SS...F..',
    '..F......F..',
    '..FF....FF..',
    '...FFFFFF...',
    '.....FF.....',
    '.....FF.....',
    '.....FF.....',
    '....FFFF....',
  ],
}

export const MENU: Menu = [ICE_WATER, ALMONDS, CAVIAR, MIRROR]
