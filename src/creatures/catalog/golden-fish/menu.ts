import type { Dish, Menu } from '../../model/creature'

/** Three of them, thin and torn, as they come out of the tin. */
const FLAKE: Dish = {
  id: 'flake',
  palette: { R: '#f07a4a', Y: '#f2c14e', G: '#8cc46a' },
  grid: [
    '....RRR.....',
    '..RRR.RRR...',
    '.RR.RRRRRR..',
    '.RRRRR.RR...',
    '..RR.RRR....',
    '............',
    'GGG......YY.',
    'GG.GG..YYYYY',
    '.GGGG.YYY.YY',
    '..GG..YYYYY.',
    '.......YY.YY',
    '........YY..',
  ],
}

/** A fan with its ribs, on its hinge. */
const SEASHELL: Dish = {
  id: 'seashell',
  palette: { S: '#f3c9a5', D: '#d98a6a' },
  grid: [
    '...DSSSSD...',
    '.SDDSSSSDDS.',
    'SSDD.SS.DDSS',
    'SSDD.SS.DDSS',
    'SSDD.SS.DDSS',
    'SSDD.SS.DDSS',
    '.SDD.SS.DDS.',
    '..DDSSSSDD..',
    '...DSSSSD...',
    '....SSSS....',
    '..DDDDDDDD..',
    '...DDDDDD...',
  ],
}

/** Large and round with its gleam, in the lower half of its shell. */
const PEARL: Dish = {
  id: 'pearl',
  palette: { P: '#f4ecff', V: '#9c86d6' },
  grid: [
    '....PPPP....',
    '..PPPPPPPP..',
    '..PP..PPPP..',
    '..P..PPPPP..',
    '..P.PPPPPP..',
    '..PPPPPPPP..',
    '...PPPPPP...',
    'VV..PPPP..VV',
    'V.VV....VV.V',
    '.V..VVVV..V.',
    '..VV.VV.VV..',
    '....VVVV....',
  ],
}

/** With its rows of knobs, and one arm that waves. */
const STARFISH: Dish = {
  id: 'starfish',
  palette: { R: '#ff7f6b' },
  grid: [
    '......RR....',
    '.....RRR....',
    '.....R.RR.RR',
    'R....RRRRRRR',
    'RRRRRR.RR.R.',
    'RR.R.RRRRR..',
    '.RRRRR.RR...',
    '...RRRRR....',
    '..RR.RR.RR..',
    '..RRRRRRRR..',
    '.RR.R..R.RR.',
    '.RRR....RRR.',
  ],
}

export const MENU: Menu = [FLAKE, SEASHELL, PEARL, STARFISH]
