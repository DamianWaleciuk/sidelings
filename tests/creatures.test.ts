import { expect } from 'claude-code/testing'

import { EMPTY } from '../src/creatures/model/creature'
import { CELL_HEIGHT, CELL_WIDTH, SIDE_ROOM, paint } from '../src/creatures/model/paint'
import { CREATURES } from '../src/creatures/catalog'
import duck from '../src/creatures/catalog/rubber-duck'
import snail from '../src/creatures/catalog/snail'
import spaghetti from '../src/creatures/catalog/spaghetti-monster'
import wolfit from '../src/creatures/catalog/wolfit'
import { GAITS, STRIDE } from '../src/creatures/model/gait'
import { createIdler } from '../src/creatures/model/idle'
import { OWN_LINES, SCENE_LINES } from '../src/creatures/model/lines'
import { GENDERS, LANGUAGE_CODES, speakTo } from '../src/language'
import { columnsOf } from '../src/text-width'
import { petName } from '../src/words'
import { layoutBubble } from '../src/ui/bubble-layout'
import { DISH_SIZE, IDLE_ACTS } from '../src/creatures/model/creature'
import type { Animation } from '../src/creatures/model/creature'
import type { Personality } from '../src/creatures/model/personality'
import { test } from './kit'

/** Every line of a personality, those on topics included. */
const linesOf = ({ topics, ...occasions }: Personality) => [...Object.values(occasions), ...Object.values(topics)].flat()
const posesOf = (animation: Animation) => new Set(animation.map(({ grid }) => grid.join('\n')))

for (const [id, creature] of Object.entries(CREATURES)) {
  test(`${id} is drawn in whole cells, every frame its size, in its own colours`, () => {
    expect(creature.id).toBe(id)
    expect([creature.width % CELL_WIDTH, creature.height % CELL_HEIGHT]).toEqual([0, 0])

    const faults = Object.entries({ ...creature.animations, ...creature.acts, ...creature.stride }).flatMap(([mood, animation]) =>
      animation.flatMap(({ grid }, index) => {
        const where = `${mood} ${index}`
        const rows = grid.length === creature.height ? [] : [`${where}: ${grid.length} rows`]
        return rows.concat(
          grid.flatMap((row, y) => {
            const isWide = row.length === creature.width
            const unknown = [...row].filter(key => key !== EMPTY && !(key in creature.palette))
            return isWide && unknown.length === 0 ? [] : [`${where}, row ${y}: "${row}"`]
          }),
        )
      }),
    )
    expect(faults).toEqual([])
  })

  test(`${id} is of a size that leaves room for its bubble`, () => {
    // Without the room on its sides, which is blank but for a shake.
    expect([20, 24, 28]).toContain(creature.width - 2 * SIDE_ROOM)
    // With the four rows kept for a hop. The rabbit came before the rule; Wolfit and the fire fox are taller on purpose, by the owner's decision of 2026-12-18.
    const TALL: Readonly<Record<string, number>> = { rabbit: 28, wolfit: 32, 'fire-fox': 28 }
    expect(TALL[id] !== undefined ? [TALL[id]] : [20, 24]).toContain(creature.height)
    // The eyes are under what a bubble may cover, and over the blanket.
    const eyes = creature.acts.breathe[0].grid.flatMap((row, y) => (row.includes('E') ? [y] : []))
    expect([Math.min(...eyes) >= 8, Math.max(...eyes) < creature.height - 4]).toEqual([true, true])
  })

  test(`${id} keeps the rules of every creature`, () => {
    const { acts, animations, idles, stride } = creature

    // An act of its own: poses that nothing else it does has.
    const common = new Set([...posesOf(acts.breathe), ...posesOf(acts.look), ...posesOf(acts.stretch)])
    expect([...posesOf(acts.signature)].filter(pose => !common.has(pose)).length).toBeGreaterThan(0)
    for (const idle of idles) {
      const seen = posesOf(idle)
      for (const act of IDLE_ACTS) expect([...posesOf(acts[act])].every(pose => seen.has(pose))).toBe(true)
    }

    // Bored, it makes a face that idling does not have.
    const idling = posesOf(animations.idle)
    expect([...posesOf(animations.bored)].some(pose => idling.has(pose))).toBe(false)

    // One emoji, as the button has the room for no more.
    expect(creature.foodIcon).toMatch(/^\p{Extended_Pictographic}\uFE0F?$/u)

    const { stats, likes, dislikes, favourite } = creature.nature
    const { hobby, dishes } = creature.about.en
    expect(Object.values(stats).every(percent => Number.isInteger(percent) && percent >= 0 && percent <= 100)).toBe(true)
    expect([1, 2, 3, 4, 5]).toContain(creature.rarity)
    expect(likes).not.toBe(dislikes)
    // It goes into a sentence, and a line of the settings.
    expect(hobby).toMatch(/^[a-z][^.]{3,55}$/)
    expect(creature.menu.map(({ id }) => id)).toContain(favourite)
    expect(creature.menu.map(({ id }) => id)).toEqual([...dishes])
    for (const about of Object.values(creature.about)) {
      const { name, character } = about
      expect([JSON.stringify(about).includes('TODO'), columnsOf(name) <= 16, columnsOf(character) <= 160]).toEqual([false, true, true])
    }

    // How it speaks, for the model: the rabbit and the cat have none.
    if (!['rabbit', 'grumpy-cat'].includes(creature.id)) {
      const { manner = '' } = creature
      expect([manner === '', manner.includes('TODO'), manner.length <= 200]).toEqual([false, false, true])
    }

    // Its personality is its own.
    expect(JSON.stringify(creature.personality)).not.toContain('TODO')
    const others = Object.values(CREATURES).filter(({ id }) => id !== creature.id)
    expect(others.every(({ about }) => about.en.character !== creature.about.en.character)).toBe(true)

    // It gets somewhere, with its eyes on the way.
    expect([stride.left.at(-1)?.x, stride.right.at(-1)?.x]).toEqual([STRIDE, STRIDE])
    expect(stride.left[0].grid).not.toEqual(stride.right[0].grid)
  })
}

test('the catalog has creatures of every rarity', () => {
  const all = Object.values(CREATURES)
  expect([1, 2, 3, 4, 5].filter(stars => !all.some(({ rarity }) => rarity === stars))).toEqual([])
})

test('the name of a creature is shown with a capital letter in every language', () => {
  const shown = Object.values(CREATURES).flatMap(pet => LANGUAGE_CODES.map(code => petName(pet, code)))
  expect(shown.filter(name => /^\p{Ll}/u.test(name))).toEqual([])
})

test('no two creatures share a name or an icon', () => {
  const all = Object.values(CREATURES)
  for (const code of LANGUAGE_CODES) expect(new Set(all.map(({ about }) => about[code].name.toLowerCase())).size).toBe(all.length)
  expect(new Set(all.map(({ foodIcon }) => foodIcon)).size).toBe(all.length)
})

test('every creature has 30 lines of its own in every language, short enough for its bubble', () => {
  expect(Object.values(OWN_LINES).reduce((sum: number, count) => sum + count, 0)).toBe(30)
  const all = Object.values(CREATURES).flatMap(({ id, height, lines }) =>
    LANGUAGE_CODES.flatMap(code => {
      const counts = Object.fromEntries(Object.entries(lines[code]).map(([occasion, { length }]) => [occasion, length]))
      // Those about its scenes are not written for all yet.
      const ofScenes = Object.fromEntries(Object.entries(SCENE_LINES).filter(([scene]) => scene in lines[code]))
      expect([id, code, counts]).toEqual([id, code, { ...OWN_LINES, ...ofScenes }])
      expect(lines[code].hungry.every(line => line.includes('/sidelings feed'))).toBe(true)
      expect([id, code, [...lines[code].risen, ...(lines[code].special ?? []), ...(lines[code].encore ?? [])].filter(line => line.includes('…'))]).toEqual([id, code, []])
      // The rows the terminal gives, see tests/speech.test.tsx.
      const rows = 8 + 4 - height / CELL_HEIGHT
      // Each way of speaking to the person is a line of its own here.
      return Object.values(lines[code]).flat().map(line => ({ line, forms: GENDERS.map(gender => speakTo(gender, line)), name: `${id}, ${code}: ${line}`, rows }))
    }),
  )
  const isBad = ({ forms, rows }: (typeof all)[number]) =>
    forms.some(line => /TODO|[{}|]/.test(line) || columnsOf(line) > 60 || layoutBubble(line, { columns: 40, rows }) === undefined)
  expect(all.filter(isBad).map(({ name }) => name)).toEqual([])
  expect(new Set(all.map(({ line }) => line)).size).toBe(all.length)
})

test('no English line is told twice, those of the personalities included', () => {
  const told = Object.values(CREATURES).flatMap(({ lines, personality }) => [...Object.values(lines.en).flat(), ...linesOf(personality)])
  expect(told.filter((line, index) => told.indexOf(line) !== index)).toEqual([])
})

test('every food is drawn in full, in its own colours, and no two look the same', () => {
  const menus = Object.entries(CREATURES).flatMap(([id, { menu }]) => menu.map(dish => ({ ...dish, of: id })))
  const seen = new Map<string, string>()
  const faults = menus.flatMap(({ of, id, grid, palette }) => {
    const name = `${of}: ${id}`
    const drawing = grid.map(row => row.replace(/[^.]/g, '#')).join('\n')
    const twin = seen.get(drawing)
    seen.set(drawing, name)
    const isWhole = grid.length === DISH_SIZE && grid.every(row => row.length === DISH_SIZE)
    const unknown = [...grid.join('')].filter(key => key !== EMPTY && !(key in palette))
    return [
      ...(isWhole ? [] : [`${name} is not ${DISH_SIZE} by ${DISH_SIZE}`]),
      ...(unknown.length === 0 ? [] : [`${name} has no colour for ${unknown[0]}`]),
      ...(twin === undefined ? [] : [`${name} looks like ${twin}`]),
      // Its name is typed after `/sidelings feed`.
      ...(/^[a-z]+(-[a-z]+)*$/.test(id) ? [] : [`${name} is not a name like honey-cake`]),
    ]
  })
  expect(faults).toEqual([])
  for (const { menu } of Object.values(CREATURES)) expect(new Set(menu.map(({ id }) => id)).size).toBe(menu.length)
})

test('a block of 2 by 4 dots becomes one braille character', () => {
  const palette = { A: '#111111', B: '#222222' }

  expect(paint(['A...BB', 'A...BB', 'A...BB', 'A...BA'], palette)).toEqual([
    [{ text: '⡇', color: '#111111' }, { text: '\u00a0' }, { text: '⣿', color: '#222222' }],
  ])
})

test('idling goes through all four acts in an order that changes, the same for the same seed', () => {
  const [creature] = Object.values(CREATURES)
  if (!creature) throw new Error('no creatures')
  const actsOf = (seed: number) => {
    const next = createIdler(creature, seed)
    return Array.from({ length: 8 }, () => {
      const [, ...steps] = next()
      return IDLE_ACTS.find(act => creature.acts[act][0] === steps[0])
    })
  }
  const orders = [1, 2, 3, 4].map(actsOf)
  for (const order of orders) {
    expect([new Set(order.slice(0, 4)).size, new Set(order.slice(4)).size]).toEqual([4, 4])
  }
  expect(new Set(orders.map(order => order.join())).size).toBeGreaterThan(1)
  expect(actsOf(1)).toEqual(orders[0])
})

test('an own act may hold a paw out into the room at the side, and wink with one eye', () => {
  const { signature } = wolfit.acts
  const isOut = (row: string) => row.slice(0, SIDE_ROOM) !== EMPTY.repeat(SIDE_ROOM) || row.slice(-SIDE_ROOM) !== EMPTY.repeat(SIDE_ROOM)
  expect(signature.some(({ grid }) => grid.some(isOut))).toBe(true)
  expect(signature.every(({ grid }) => grid.every(row => row.length === wolfit.width))).toBe(true)
  // A wink: an eye shut on the left, the right one round.
  const eyes = (grid: readonly string[]) => grid.map(row => [...row].map(key => (key === 'E' ? 'E' : '.')).join(''))
  const winks = signature.map(({ grid }) => eyes(grid)).filter(rows => {
    const dots = rows.flatMap((row, y) => [...row].flatMap((key, x) => (key === 'E' ? [[x, y] as const] : [])))
    const [left, right] = [dots.filter(([x]) => x < wolfit.width / 2), dots.filter(([x]) => x >= wolfit.width / 2)]
    return new Set(left.map(([, y]) => y)).size === 1 && new Set(right.map(([, y]) => y)).size === 2
  })
  expect(winks.length).toBeGreaterThan(0)
})

test('a scene may hold a paw out into the room at the side too', () => {
  const { special } = wolfit.animations
  expect(special.every(({ grid }) => grid.every(row => row.length === wolfit.width))).toBe(true)
  // The grey of its arm, and not only light of the scene, in the room on its right.
  expect(special.some(({ grid }) => grid.some(row => row.slice(-SIDE_ROOM).includes('O')))).toBe(true)
})

test('a floating creature rises and sinks without a squat', () => {
  const [sit, squashed, lifted, leftUp, rightUp] = [['s'], ['q'], ['l'], ['a'], ['b']] as const
  expect(GAITS.float({ sit, squashed, lifted, leftUp, rightUp })).toEqual([
    { grid: sit, ms: 260, x: 2 },
    { grid: lifted, ms: 320, x: 4 },
    { grid: lifted, ms: 320, x: 6 },
    { grid: sit, ms: 260, x: 8 },
  ])
})

test('a creature seen from the side keeps its face on the left, and turns round to go right', () => {
  const { acts, stride, width } = snail
  const eyes = acts.breathe[0].grid.flatMap(row => [...row].flatMap((key, x) => (key === 'E' ? [x] : [])))
  expect([Math.min(...eyes), Math.max(...eyes)]).toEqual([3 + SIDE_ROOM, 8 + SIDE_ROOM])
  expect(Math.max(...eyes)).toBeLessThan(width / 2)
  const turned = stride.left.map(step => ({ ...step, grid: step.grid.map(row => [...row].reverse().join('')) }))
  expect(stride.right).toEqual(turned)
})

test('a slithering creature never leaves the ground', () => {
  const [sit, squashed, lifted, leftUp, rightUp] = [['s'], ['q'], ['l'], ['a'], ['b']] as const
  expect(GAITS.slither({ sit, squashed, lifted, leftUp, rightUp })).toEqual([
    { grid: squashed, ms: 320, x: 2 },
    { grid: sit, ms: 320, x: 4 },
    { grid: squashed, ms: 320, x: 6 },
    { grid: sit, ms: 320, x: 8 },
  ])
})

test('a glitching creature jumps ahead, snaps back and still arrives', () => {
  const [sit, squashed, lifted, leftUp, rightUp] = [['s'], ['q'], ['l'], ['a'], ['b']] as const
  expect(GAITS.glitch({ sit, squashed, lifted, leftUp, rightUp })).toEqual([
    { grid: sit, ms: 240, x: 2 },
    { grid: lifted, ms: 80, x: 8 },
    { grid: sit, ms: 240, x: 2 },
    { grid: squashed, ms: 80, x: 6 },
    { grid: sit, ms: 240, x: 8 },
  ])
})

test('frames have the colour of the outline, and those of Wolfit its blue', () => {
  expect(duck.accent).toBe(duck.palette.O)
  expect(wolfit.accent).toBe('#2f7cf0')
})

test('the rubber duck only asks', () => {
  const { lines, personality } = duck
  const spoken = [...Object.values(lines).flatMap(own => Object.values(own).flat()), ...linesOf(personality)]
  expect(spoken.filter(line => !/[?？]$/.test(line))).toEqual([])
})

test('the spaghetti monster never leaves a coincidence unanswered', () => {
  const own = (code: 'pl' | 'en') => Object.values(spaghetti.lines[code]).flat()
  for (const [said, asks, whole] of [[own('pl'), /Przypadek\?/, /Przypadek\? Nie sądzę\./], [own('en'), /Coincidence\?/, /Coincidence\? I think not\./]] as const) {
    const asking = said.filter(line => asks.test(line))
    expect([asking.length >= 3 && asking.length <= 5, asking.every(line => whole.test(line))]).toEqual([true, true])
  }
})

test('only the beaver swears, and not all the time', () => {
  const swearsIn = (said: readonly string[]) => said.filter(line => /kurw/i.test(line)).length
  for (const { id, lines, personality } of Object.values(CREATURES)) {
    const allowed = id === 'beaver' ? { lines: [3, 4], personality: [1, 2, 3, 4, 5] } : { lines: [0], personality: [0] }
    for (const code of LANGUAGE_CODES) {
      const count = swearsIn(Object.values(lines[code]).flat())
      expect([id, code, count, allowed.lines.includes(count)]).toEqual([id, code, count, true])
    }
    const count = swearsIn(linesOf(personality))
    expect([id, count, allowed.personality.includes(count)]).toEqual([id, count, true])
  }
})

/** The swear words the foul fowl hides, in every language, as they must never be: whole. Short ones end where the word does, so that no innocent one is taken for them. */
const UNCENSORED = new RegExp(
  [
    // \b takes ó and ß for the end of a word, so the bounds are letters.
    String.raw`(?<!\p{L})(?:${[
      'shit', 'dipshit', 'bullshit', 'crap', '(?:dumb|jack)?ass(?:ed|es|holes?)?(?!\\p{L})',
      'zjeb', 'chuj', 'gówn', 'dup(?:a|ą|ę|y|ie|o|sko)(?!\\p{L})', 'sra(?:ć|m|sz|ł|ła|nie)(?!\\p{L})',
      '(?:be)?schiss', 'arsch', 'kack', 'verdammt', 'verfickt',
      'mierda', 'puta', 'culo', 'joder', 'jod[ei]', 'cag(?:a|o|ue)', 'gilipollas',
      'merde', 'cul(?!\\p{L})', 'chi(?:er|é|ant)', 'bordel', 'connard', 'putain', 'trouduc',
      'merda', 'porra', 'caralho', 'bunda', 'babaca',
    ].join('|')})`,
    // In the middle of a word too.
    'fuck|kurw|pierdol|schei(?:ß|ss)',
    // Japanese has no gaps between words. A bucket is no swear word.
    'クソ|糞|(?<!バ)ケツ|ボケ|バカ|馬鹿|ちくしょう|畜生',
  ].join('|'),
  'iu',
)

/** A word of which only the first letters show. */
const CENSORED = /\p{L}\*{2,}/u

test('only the foul fowl has swear words, each with most of it hidden', () => {
  for (const { id, lines, personality } of Object.values(CREATURES)) {
    const spoken = [...LANGUAGE_CODES.map(code => Object.values(lines[code]).flat()), linesOf(personality)]
    if (id !== 'foul-fowl') {
      expect([id, spoken.flat().filter(line => line.includes('*'))]).toEqual([id, []])
      continue
    }
    for (const said of spoken.slice(0, -1)) {
      const count = said.filter(line => CENSORED.test(line)).length
      expect([count, count >= 8 && count <= 12]).toEqual([count, true])
    }
    // No asterisk but those that hide a word, and no word hidden in full.
    expect(spoken.flat().filter(line => line.replace(/\p{L}\*{2,}/gu, '').includes('*'))).toEqual([])
    expect(spoken.flat().filter(line => UNCENSORED.test(line))).toEqual([])
  }
})
