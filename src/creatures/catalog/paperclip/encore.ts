import { GLINT, draw, rowsOf } from './special'
import type { Pose } from './special'
import type { Grid } from '../../model/creature'
import type { Placed, SceneStep, Special } from '../../model/scene'

/** So many sheets from the side, the upper ones further out. */
const pile = (sheets: number, wide: number): Grid =>
  Array.from({ length: 2 * sheets - 1 }, (_, row) => (row % 2 === 1 ? '' : `${'.'.repeat(row % 4 === 0 ? 0 : 1)}${'W'.repeat(wide - 1)}`))

const props = () => ({
  pile1: pile(1, 10),
  pile4: pile(4, 10),
  pile8: pile(8, 10),
  below3: pile(3, 24),
  below5: pile(5, 24),
  below6: pile(6, 24),
  sheet: ['..WWWWWWWW', '..W......W', '.W.LLLLL.W', '.W......W.', 'W.LLLL..W.', 'W.......W.', 'WWWWWWWW..'],
  sheetFlat: ['WWWW........', 'W...WWWWW...', '.W.......WWW', '..WWWW.....W', '......WWWWWW'],
  sheetUp: ['.WWWWW.', '.W....W', '.W.LL.W', 'W.LL..W', 'W.....W', 'W.LL.W.', 'W....W.', '.WWWWW.'],
  ream: ['WWWWWWWWWW', '', 'WWWWWWWWWW', '', 'WWWWWWWWWW', '', 'WWWWWWWWWW'],
  wireFlat: ['OOOOOOOOOOOOOOOOOOOO', 'OOOOOOOOOOOOOOOOOOOO'],
  wireBent: ['..OOOO', '.OOOOO', 'OOO...', 'OO....', 'OO....', 'OO....', 'OO....', 'OO....', 'OOO...', '.OOOOO', '..OOOO'],
  wireUp: Array<string>(16).fill('OO'),
  scrap: ['.WWWWW', '.W...W', 'W...W.', 'WWWWW.'],
  ping: ['Y....Y....Y', '.YY..Y..YY.', '..YY...YY..', '...........', 'YYY.....YYY', '...........', '..YY...YY..', '.YY..Y..YY.', 'Y....Y....Y'],
  drop: ['.D', 'DD', 'DD'],
  glint: GLINT,
} satisfies Special['props'])
type Prop = keyof ReturnType<typeof props>

const at = (name: Prop, x: number, y: number, flip?: 'flip'): Placed => [name, x - 2, y, flip]
const acts = (ms: number, pose: Pose, behind: Placed[] = [], x = 0): SceneStep => ({ left: rowsOf(draw(pose)), eyes: 'none', x, behind, ms })
/** With its jaws at the left, where the sheets come from. */
const bites = (ms: number, pose: Pose, ...sheets: Placed[]) => acts(ms, pose, sheets, 2)
/** A row of characters over the floor, on what lies there. */
const drops = (ms: number, pose: Pose, ...over: Placed[]): SceneStep => ({ ...acts(ms, pose), lift: 4, over })
const flies = (ms: number, ...over: Placed[]): SceneStep => ({ isGone: true, over, ms })

/** Holds one sheet, and then some more. With one too many it goes off like a slingshot. In the end it does hold them all together: it sits on them. */
export const ENCORE: Special = {
  palette: { D: '#5cc8ff' },
  props,
  steps: () => [
    { eyes: 'left', ms: 120 },
    acts(120, { shape: 'flicks', eyes: 'startled', mouth: 'gasp' }, [at('sheet', 0, 0)]),
    bites(80, { shape: ['clip', 'grips', 0.5], eyes: 'open', look: -1, mouth: 'gasp' }, at('sheetFlat', 0, 5)),
    bites(200, { shape: 'nips', eyes: 'smiling', mouth: 'grin' }, at('pile1', 0, 14)),
    bites(100, { shape: 'nips', eyes: 'open', look: -1, mouth: 'smile' }, at('pile1', 0, 14), at('sheetFlat', -2, 2)),
    bites(80, { shape: 'grips', eyes: 'startled', mouth: 'gasp' }, at('pile1', 0, 14), at('sheetFlat', 0, 7)),
    bites(160, { shape: 'grips', eyes: 'smiling', mouth: 'grin' }, at('pile4', 0, 11)),
    bites(100, { shape: 'grips', high: 0.95, eyes: 'open', look: -1, mouth: 'flat' }, at('pile4', 0, 11), at('ream', -2, 0)),
    bites(80, { shape: ['grips', 'strains', 0.5], eyes: 'startled', mouth: 'gasp' }, at('pile8', 0, 8)),
    bites(160, { shape: 'strains', eyes: 'closed', mouth: 'flat' }, at('pile8', 0, 6)),
    bites(80, { shape: 'strains', lean: -1, eyes: 'closed', mouth: 'frown' }, at('pile8', 0, 6), at('drop', 18, 0)),
    bites(80, { shape: 'strains', lean: 1, high: 0.95, eyes: 'closed', mouth: 'frown' }, at('pile8', 0, 6), at('drop', 20, 2)),
    bites(120, { shape: 'strains', eyes: 'pleading', mouth: 'flat' }, at('pile8', 0, 6), at('drop', 20, 1)),
    // One more, and it is only a small one.
    bites(160, { shape: 'strains', eyes: 'open', look: -1, mouth: 'flat' }, at('pile8', 0, 6), at('scrap', 4, 0)),
    bites(240, { shape: 'strains', eyes: 'startled', mouth: 'flat' }, at('pile8', 0, 6), at('scrap', 2, 2)),
    // Drawn back as far as it goes, and off.
    bites(120, { shape: 'strains', x: -2, lean: 3, high: 0.95, eyes: 'closed', mouth: 'flat' }, at('pile8', 0, 6)),
    acts(100, { shape: 'nips', eyes: 'startled', mouth: 'gasp' }, [at('pile8', -6, 6), at('ping', -1, 9)], 2),
    acts(80, { shape: 'straight', x: 1, lean: 4, eyes: 'startled', mouth: 'none' }, [at('sheetUp', 0, 0), at('sheetFlat', -2, 10), at('sheet', 0, 17)]),
    // Off the ceiling, off the walls.
    flies(80, at('wireFlat', 2, 0), at('sheetUp', 3, 4), at('sheet', 12, 8), at('sheetFlat', 0, 17)),
    flies(80, at('wireBent', 0, 4), at('sheet', 6, 0), at('sheetUp', 15, 2), at('sheetFlat', 10, 15, 'flip')),
    flies(80, at('wireBent', 18, 12, 'flip'), at('sheetFlat', 2, 1), at('sheet', 12, 3, 'flip'), at('sheetUp', 4, 12)),
    flies(80, at('wireUp', 10, -8), at('sheet', 0, 6), at('sheetFlat', 12, 8), at('sheetUp', 6, 15, 'flip')),
    // All of it comes down again, and look how neatly.
    flies(100, at('sheetFlat', 2, 2), at('sheet', 13, 4, 'flip'), at('sheetUp', 4, 10), at('below3', 0, 19)),
    flies(100, at('sheet', 4, 5), at('sheetFlat', 11, 10, 'flip'), at('below5', 0, 15)),
    flies(280, at('below6', 0, 13), at('glint', 18, 5)),
    flies(80, at('wireUp', 10, -6), at('below6', 0, 13)),
    drops(80, { up: 8, high: 0.5, wide: 1.2, eyes: 'closed', mouth: 'gasp' }, at('below6', 0, 13)),
    drops(120, { up: 4, high: 0.4, wide: 1.2, eyes: 'startled', mouth: 'none' }, at('below5', 0, 15)),
    drops(160, { up: 5, high: 0.55, lean: -1, eyes: 'open', look: -1, mouth: 'flat' }, at('below5', 0, 15)),
    drops(200, { up: 5, high: 0.55, eyes: 'smiling', mouth: 'grin' }, at('below5', 0, 15), at('glint', 0, 4), at('glint', 20, 8)),
    // The small one was still up there.
    drops(160, { up: 5, high: 0.5, eyes: 'startled', mouth: 'gasp' }, at('below5', 0, 15), at('scrap', 11, -1)),
    drops(200, { up: 5, high: 0.45, wide: 1.1, eyes: 'closed', mouth: 'frown' }, at('below5', 0, 15), at('scrap', 9, 1)),
    drops(120, { up: 5, high: 0.45, wide: 1.1, eyes: 'open', look: -1, mouth: 'flat' }, at('below5', 0, 15), at('scrap', 9, 1)),
    drops(200, { up: 5, high: 0.5, eyes: 'smiling', mouth: 'grin' }, at('below5', 0, 15), at('scrap', 9, 0)),
    // It is pulled out from under it.
    acts(80, { high: 0.8, wide: 1.1, eyes: 'closed', mouth: 'grin' }, [at('below3', 8, 19)]),
    acts(80, { high: 0.9, eyes: 'open', look: 1, mouth: 'grin' }, [at('below3', 18, 19)]),
    { eyes: 'smiling', ms: 160 },
    { ms: 120 },
  ],
}
