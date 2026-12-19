import type { Dish, Menu } from '../../model/creature'

/** Bitten once, long ago; there is moss on the icing. */
const STALE_DONUT: Dish = {
  id: 'stale-donut',
  palette: { D: '#c98f55', I: '#ffd0dc', V: '#5f9f58' },
  grid: [
    '...VIIII....',
    '.IVVIIII....',
    '.IVVIIII....',
    'IIVVIIII..DD',
    'VVII....IIDD',
    'VVII....IIDD',
    'VVII....IIDD',
    'DDII....VVII',
    'DDDDIIDDVVDD',
    '.DDDDDDDVVD.',
    '.DDDDDDDDDD.',
    '...DDDDDD...',
  ],
}

/** Nobody came for it, and there are icicles on the cup. */
const COLD_COFFEE: Dish = {
  id: 'cold-coffee',
  palette: { W: '#f0ebe0', K: '#8a5a3c', I: '#8fd8ff' },
  grid: [
    '............',
    '............',
    'WW......WW..',
    'WWKKKKKKWW..',
    'WWWWWWWWWWWW',
    'WWWWWWWWWW.W',
    'WWWWWWWWWW.W',
    'WWWWWWWWWWWW',
    'IIWWWWWWII..',
    '.IWWWWWWI...',
    '.I......I...',
    '.I..........',
  ],
}

/** A whole bone stands in it. */
const BONE_BROTH: Dish = {
  id: 'bone-broth',
  palette: { O: '#eceff4', Y: '#f0b04a', R: '#c8505a' },
  grid: [
    '......OO.OO.',
    '......OOOOO.',
    '.......OOO..',
    '......OOO...',
    '.....OOO....',
    '....OOO.....',
    '.YYYOOO.YYY.',
    'YYYYOOO.YYYY',
    'RRRRRRRRRRRR',
    '.RRRRRRRRRR.',
    '..RRRRRRRR..',
    '...RRRRRR...',
  ],
}

/** Carved, with a grin of its own. */
const PUMPKIN: Dish = {
  id: 'pumpkin',
  palette: { P: '#ff9a3c', V: '#5fa860' },
  grid: [
    '......VV....',
    '.....VV.....',
    '....VVV.....',
    '....VV......',
    '.PPPPPPPPPP.',
    'PPPPPPPPPPPP',
    'PP..PPPP..PP',
    'PP..PPPP..PP',
    'PPPPPPPPPPPP',
    'PP.PP.PP.PPP',
    'PPP......PPP',
    '.PPPPPPPPPP.',
  ],
}

export const MENU: Menu = [STALE_DONUT, COLD_COFFEE, BONE_BROTH, PUMPKIN]
