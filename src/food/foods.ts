import type { Grid, Palette } from '../creatures/model/creature'

/** Something to feed a pet with: worth `tokens`, drawn 12 by 12 dots. */
export type Food = { id: string; tokens: number; palette: Palette; grid: Grid }

const CARROT: Food = {
  id: 'carrot',
  tokens: 10_000,
  palette: { G: '#7bc96f', C: '#ff9f43' },
  grid: [
    '...G..G.G...',
    '....G.GG....',
    '.....GG.....',
    '.....GG.....',
    '...CCCCCC...',
    '...C....C...',
    '...C.CC.C...',
    '....C...C...',
    '....C..C....',
    '....CC.C....',
    '.....CC.....',
    '.....CC.....',
  ],
}

const APPLE: Food = {
  id: 'apple',
  tokens: 50_000,
  palette: { S: '#a9825a', G: '#7bc96f', R: '#f0616d' },
  grid: [
    '.....S.GG...',
    '.....SGG....',
    '.....S......',
    '.....S......',
    '..RRR.RRR...',
    '.R...R...R..',
    '.R.......R..',
    '.R.......R..',
    '.R.......R..',
    '..R.....R...',
    '..R.....R...',
    '...RR.RR....',
  ],
}

const SALAD: Food = {
  id: 'salad',
  tokens: 200_000,
  palette: { G: '#7bc96f', W: '#8fb8de' },
  grid: [
    '............',
    '...GG.GG....',
    '..G..G..GG..',
    '.G.GG.GG..G.',
    'WWWWWWWWWWWW',
    'W..........W',
    'W..........W',
    '.W........W.',
    '.W........W.',
    '..W......W..',
    '...WWWWWW...',
    '............',
  ],
}

const CAKE: Food = {
  id: 'cake',
  tokens: 1_000_000,
  palette: { R: '#f0616d', P: '#f5a6c8', Y: '#f2d388' },
  grid: [
    '............',
    '.....RR.....',
    '.....RR.....',
    '............',
    '..PPPPPPPP..',
    '.P........P.',
    '.P..PP..P.P.',
    '.PPP..PP.PP.',
    '.Y........Y.',
    '.Y........Y.',
    '.Y........Y.',
    '.YYYYYYYYYY.',
  ],
}

export const FOODS: readonly Food[] = [CARROT, APPLE, SALAD, CAKE]

/** Reads how much to feed or take: a food's name, `50000`, `50,000`, `50k` or `1.5m`. */
export function parseTokens(text: string): number | undefined {
  const asked = text.trim().toLowerCase()
  const food = FOODS.find(({ id }) => id === asked)
  if (food) return food.tokens

  const match = /^(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)([km]?)$/.exec(asked)
  if (!match) return undefined
  const unit = { '': 1, k: 1_000, m: 1_000_000 }[match[2] ?? ''] ?? 1
  const tokens = Math.round(Number((match[1] ?? '').replaceAll(',', '')) * unit)
  return tokens > 0 ? tokens : undefined
}
