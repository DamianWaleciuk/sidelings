import type { Dish, Menu } from '../../model/creature'

/** In a tall glass, with more ice than water. */
const ICE_WATER: Dish = {
  id: 'ice-water',
  palette: { W: '#d8f3ff', B: '#5cc0ff' },
  grid: [
    '......BBBB..',
    '......BB....',
    '......BB....',
    '.W....BB..W.',
    '.W.WWWW...W.',
    '.W.W..W...W.',
    '.W.W..WWWWW.',
    '.W.WWWW...W.',
    '.W....W...W.',
    '.W....WWWWW.',
    '.WW......WW.',
    '..WWWWWWWW..',
  ],
}

/** Counted: six. */
const ALMONDS: Dish = {
  id: 'almonds',
  palette: { A: '#c98a4b' },
  grid: [
    '..AA........',
    '.AAAA...AA..',
    '.A.AA..AAAA.',
    '.A.AA..A.AA.',
    '.AAAA..A.AA.',
    '..AA...AAAA.',
    '........AA..',
    '...AA.......',
    '.AAAAAA..AA.',
    'AA....AAAA.A',
    '.AAAAAA.A.AA',
    '...AA...AAA.',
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
    '..FFFFFF....',
    '.FF....FF...',
    'FF......FF..',
    'FF..SS..FF..',
    'FF.SS...FF..',
    'FF.S....FF..',
    '.FF....FF...',
    '..FFFFFF....',
    '......FFF...',
    '.......FFF..',
    '........FFF.',
    '.........FF.',
  ],
}

export const MENU: Menu = [ICE_WATER, ALMONDS, CAVIAR, MIRROR]
