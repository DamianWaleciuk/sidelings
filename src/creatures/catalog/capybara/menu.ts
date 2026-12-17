import type { Dish, Menu } from '../../model/creature'

/** Cut in half, as it is served in the water. */
const ORANGE: Dish = {
  id: 'orange',
  palette: { A: '#ff9f2e', W: '#ffe3b0' },
  grid: [
    '............',
    '............',
    '............',
    'AAAAAAAAAAAA',
    'A.WW.WW.WW.A',
    'A.WW.WW.WW.A',
    'A..W.WW.W..A',
    '.A.W.WW.W.A.',
    '.A...WW...A.',
    '..AA....AA..',
    '....AAAA....',
    '............',
  ],
}

/** A whole one, with a net all over its skin. */
const MELON: Dish = {
  id: 'melon',
  palette: { S: '#8a9a4a', G: '#c5d67a' },
  grid: [
    '............',
    '...SSSS.....',
    '......S.....',
    '.....SSS....',
    '...GGGGGG...',
    '.GG.G..G.GG.',
    'G..G.GG.G..G',
    'G.G.G..G.G.G',
    'GG.G....G.GG',
    'G.G.G..G.G.G',
    '.GG..GG..GG.',
    '...GGGGGG...',
  ],
}

const REEDS: Dish = {
  id: 'reeds',
  palette: { B: '#9a6a42', G: '#7cb86a' },
  grid: [
    '....B.......',
    '...BBB......',
    '...BBB...B..',
    '...BBB..BBB.',
    '....G...BBB.',
    '.G..G...BBB.',
    '.GG.G....G..',
    '..G.G....G..',
    '..GGG....GGG',
    '....G....GG.',
    '....G....G..',
    '....G....G..',
  ],
}

/** A bale, tied twice, that has lost some of its straw already. */
const HAY: Dish = {
  id: 'hay',
  palette: { H: '#e2c25f', R: '#d0704f' },
  grid: [
    '............',
    '.....H......',
    'H...H....H..',
    '.HRHHHHRHHH.',
    'H.R....R...H',
    'H.R.HH.R.H.H',
    'H.R....R...H',
    'HHR.H..RHH.H',
    'H.R..H.R...H',
    'H.R....R.H.H',
    '.HRHHHHRHHH.',
    'H....H....HH',
  ],
}

/** From a bite to a feast. */
export const MENU: Menu = [ORANGE, MELON, REEDS, HAY]
