import type { Special } from '../../model/scene'

const props = {
  ground: ['GGGGGGGGGGGGGGGGGGGG', 'GDGGDGGGGDGGGDGGGGDG', 'GGGGGGDGGGGDGGGGGGGG', 'GGDGGGGGGGGGGGGDGGGG'],
  mound: ['....GGGGGG....', '..GGGGGGGGGG..', '.GGGGDGGGGGGG.', 'GGGGGGGGGDGGGG'],
  dirt: ['G.....G....G', '..G.G....G..', '...G..GG....', 'G..GG.GG.G.G'],
  fan: ['G...G....G...G....G.', '..G....G....G...G...', '.G..G...G.G...G...G.', '...G..G.....G..G....', '..G..G..GG..G..G..G.', '....G..GGGG..G..G...'],
} satisfies Special['props']

/** Dives into its burrow, looks out here and there, and shoots up out of the middle. */
export const SPECIAL: Special = {
  palette: { G: '#9a6b40', D: '#6b4527' },
  props,
  steps: [
    { eyes: 'left', over: [['ground', 0, 20]], ms: 300 },
    { eyes: 'open', lift: 4, over: [['ground', 0, 20]], ms: 150 },
    { eyes: 'closed', lift: -8, over: [['dirt', 4, 14], ['ground', 0, 20]], ms: 110 },
    { isGone: true, over: [['dirt', 4, 12], ['mound', 3, 16], ['ground', 0, 20]], ms: 350 },
    { eyes: 'right', x: -6, lift: -8, over: [['ground', 0, 20]], ms: 400 },
    { isGone: true, over: [['dirt', -4, 16], ['ground', 0, 20]], ms: 200 },
    { eyes: 'left', x: 6, lift: -8, over: [['ground', 0, 20]], ms: 400 },
    { isGone: true, over: [['dirt', 12, 16], ['ground', 0, 20]], ms: 200 },
    { isGone: true, over: [['mound', 3, 17], ['ground', 0, 20]], ms: 120 },
    { isGone: true, over: [['mound', 3, 16], ['ground', 0, 20]], ms: 300 },
    { eyes: 'open', mouth: 'open', over: [['fan', 0, 12], ['mound', 3, 17], ['ground', 0, 20]], ms: 120 },
    { eyes: 'smiling', mouth: 'open', lift: 4, over: [['fan', 0, 14, 'flip'], ['ground', 0, 20]], ms: 300 },
    { eyes: 'smiling', mouth: 'open', over: [['ground', 0, 20]], ms: 800 },
  ],
}
