import type { Dish, Menu } from '../../model/creature'

/** Three blades that sway the same way. */
const ALGAE: Dish = {
  id: 'algae',
  palette: { G: '#4fc08d', L: '#a8e06a' },
  grid: [
    '..GG........',
    '.GG.....GG..',
    '.GG.LL...GG.',
    '..GG.LL..GG.',
    '...GGLL.GG..',
    '...GGLL.GG..',
    '..GG.LL.GG..',
    '..GGLL...GG.',
    '...GGLL.GG..',
    '....GLLGG...',
    '....GLLG....',
    '..GGGLLGGG..',
  ],
}

/** Thin, with a ragged edge and holes in it. */
const RUST_FLAKE: Dish = {
  id: 'rust-flake',
  palette: { R: '#c8643c', L: '#f0a860' },
  grid: [
    '.....RR.....',
    '..R.RRRRR...',
    '.RRRRRRRRRR.',
    '..RRRR..RRR.',
    'RRLLRR..RRRR',
    '.RLLRRRRRRR.',
    '.RLLRRRRLL..',
    'RRLLRRRRLLRR',
    '.RRRR.RRRRRR',
    '..RRRRRR.RR.',
    '...RRRRR....',
    '....R..R....',
  ],
}

/** A tower of whorls, each fuller than the one over it, with the door at its foot. */
const SHELL: Dish = {
  id: 'shell',
  palette: { W: '#f3dcc0', P: '#e58fa8' },
  grid: [
    '.....WW.....',
    '.....WW.....',
    '....WWWW....',
    '....WWWW....',
    '...PPPPP....',
    '..PPPPPPPP..',
    '..PPPPPPPP..',
    '...PPPPPP...',
    '.WWWWWWWWWW.',
    'WWWW.....WWW',
    'WWWW......WW',
    '.WWWWW..WWW.',
  ],
}

/** The finest there is, well oiled. */
const GEAR: Dish = {
  id: 'gear',
  palette: { G: '#b9c4d4' },
  grid: [
    '....GGGG....',
    '.GG.GGGG.GG.',
    '.GGGGGGGGGG.',
    '..GGGGGGGG..',
    'GGGGG..GGGGG',
    'GGGG....GGGG',
    'GGGG....GGGG',
    'GGGGG..GGGGG',
    '..GGGGGGGG..',
    '.GGGGGGGGGG.',
    '.GG.GGGG.GG.',
    '....GGGG....',
  ],
}

export const MENU: Menu = [ALGAE, RUST_FLAKE, SHELL, GEAR]
