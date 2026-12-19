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

/** A nautilus: one coil with dark stripes, and its wide mouth to the right. */
const SHELL: Dish = {
  id: 'shell',
  palette: { W: '#f3dcc0', P: '#b5603c' },
  grid: [
    '...WPPWW....',
    '..WWPPWWPP..',
    '.WWWPPWWPPW.',
    '.WWWP...PPWW',
    'PPWW.WWW.WPP',
    'PPW.WW.W.WPP',
    'PPW.W..W.WPP',
    'PPW.WWW.WWP.',
    'WWPP...PWW..',
    '.WPPWWPPW...',
    '..PPWWPP....',
    '...PWWP.....',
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
