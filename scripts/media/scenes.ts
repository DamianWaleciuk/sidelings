/** The scenes of the README: what is typed, done and said, and when. The pets, bubbles, panes and their lines are the mod's own; the conversation around them is made up. */
import type { Elements } from 'claude-code'

import type { Act, Bubble, Mood } from '../../types'
import { BUBBLE_RANGE, RISE_AFTER_MS } from '../../src/click-rules'
import { CREATURES } from '../../src/creatures/catalog'
import { stepAtTime } from '../../src/creatures/model/animation'
import { burstMsOf } from '../../src/creatures/model/burst-scene'
import type { Animation, Creature } from '../../src/creatures/model/creature'
import { OPENING_MS } from '../../src/creatures/model/hatch-timeline'
import { CELL_HEIGHT, CELL_WIDTH } from '../../src/creatures/model/paint'
import type { Bowl } from '../../src/food/bowl'
import { createClicks } from '../../src/pet/clicks'
import { starsOf } from '../../src/pet/nature'
import { restingEggAt, sceneAt } from '../../src/ui/hatch/scene'
import { drawPetBand } from '../../src/ui/panel/band'
import { REDRAW_MS, createStroll } from '../../src/ui/panel/stroll'
import { drawCard, spacingIn } from '../../src/ui/panes/card'
import { drawFeedPane } from '../../src/ui/panes/feed'
import { PANE_ROWS } from '../../src/ui/styles/panes'
import { FLOAT_COLUMNS, ROWS } from '../../src/ui/styles/terminal'
import { TIERS } from '../../src/ui/styles/theme'
import { drawOnFloor, marginIn } from '../../src/ui/terminal/beside-prompt'
import { drawCardArt } from '../../src/ui/terminal/card-art'
import { drawOverPane } from '../../src/ui/terminal/over-pane'
import { drawGrid } from '../../src/ui/grid'
import { petName, wordsIn } from '../../src/words'
import { Stage, panelElements, terminalElements } from './elements'
import { CHAR, POINTER } from './style'

export type Scene = {
  width: number
  height: number
  /** A scene of no length is a still picture. */
  lengthMs: number
  /** The page at a moment; it is asked for one after the other. */
  draw: (ms: number) => string
}

const lengthOf = (animation: Animation): number => animation.reduce((sum, { ms }) => sum + ms, 0)
const words = wordsIn('en')
const nothing = async () => undefined
const creature = (id: string): Creature => {
  const found = CREATURES[id]
  if (found === undefined) throw new Error(`No creature "${id}"`)
  return found
}

/** What a scene shows at a moment, changed by its cues. */
type Show = { act: Act; bubble: Bubble | null; tokens: number; typed: string; isWorking: boolean; pane: boolean; talk: string[] }
type Cue = readonly [ms: number, change: Partial<Omit<Show, 'act' | 'bubble' | 'talk'>> & { mood?: Mood; /** With a mood: the burst over the pet. */ hasBurst?: boolean; say?: string | null; add?: string; type?: string }]

const KEY_MS = 45

/** Plays cues in order, with what is typed letter by letter, and tells since when the mood shown is on. */
function play(cues: readonly Cue[], tokens: number) {
  const show: Show = { act: { mood: 'idle', id: 0 }, bubble: null, tokens, typed: '', isWorking: false, pane: false, talk: [] }
  let next = 0
  let since = 0
  let typing: { text: string; from: number } | undefined
  return (ms: number): Show & { since: number } => {
    for (let cue = cues[next]; cue !== undefined && cue[0] <= ms; cue = cues[next]) {
      const { mood, hasBurst = false, say, add, type, ...rest } = cue[1]
      next += 1
      Object.assign(show, rest)
      if (mood !== undefined) {
        show.act = { mood, id: next, ...(hasBurst && { hasBurst }) }
        since = ms
      }
      if (say !== undefined) show.bubble = say === null ? null : { text: say, id: next }
      if (add !== undefined) show.talk.push(add)
      if (type !== undefined) typing = { text: type, from: ms }
      if (rest.typed !== undefined) typing = undefined
    }
    if (typing) show.typed = typing.text.slice(0, Math.floor((ms - typing.from) / KEY_MS))
    return { ...show, since }
  }
}

const TITLE = 30
const COLUMNS = 104
const FOOTER = 1

const px = (columns: number, rows: number) => ({ x: columns * CHAR.width, y: rows * CHAR.height })
const titled = (body: string) =>
  `<div class="title"><i style="left:12px;background:#ff5f57"></i><i style="left:28px;background:#febc2e"></i><i style="left:44px;background:#28c840"></i>claude</div>${body}`

type Window = { rows: number; columns?: number; /** What is drawn over all of it at a moment. */ over?: (ms: number) => string; /** Whether a bubble over the head is drawn a little higher (`BUBBLE_LIFT`). */ isLifted?: boolean }

/** A window of the terminal with its prompt, the pet beside it or on top of the pane, whichever is open. */
function terminalScene(id: string, { rows, columns = COLUMNS, over = () => '', isLifted = false }: Window, lengthMs: number, tokens: number, cues: readonly Cue[]): Scene {
  const pet = creature(id)
  const stage = new Stage('terminal', FOOTER + ROWS.box)
  const at = play(cues, tokens)
  const elements = terminalElements
  const margin = marginIn(pet, columns)
  const size = px(columns, rows)
  const working = ['✻', '✽', '✢', '·', '✢', '✽']
  const line = '─'
  let before = 0
  return {
    width: size.x + 2 * CHAR.width,
    height: size.y + TITLE + CHAR.height / 2,
    lengthMs,
    draw(ms) {
      const { act: asked, bubble, tokens: inBowl, typed, isWorking, pane, talk } = at(ms)
      stage.advance(ms - before)
      before = ms
      const act: Act = isWorking && asked.mood === 'idle' ? { ...asked, mood: 'work' } : asked
      const bowl: Bowl = { tokens: inBowl, days: {} }
      const cell = pane ? 0 : margin.left + pet.width / 2 + margin.right + 1
      const promptColumns = columns - cell
      const rule = stage.draw({ type: 'Text', props: { color: 'promptBorder' }, children: [line.repeat(promptColumns)] })
      const spinner = isWorking ? `<div class="row"> </div><div class="row accent">${working[Math.floor(ms / 160) % working.length]} Working… <span class="faint">(esc to interrupt)</span></div>` : ''
      const prompt = [
        rule,
        `❯ ${typed}<span class="cursor"> </span>`,
        rule,
        '<span class="faint">  ? for shortcuts</span>',
      ].map(row => `<div class="row">${row}</div>`)
      const actions = { feed: nothing, take: nothing, close: nothing }
      const beside = pane
        ? ''
        : `<div style="position:absolute;right:0;bottom:0">${stage.draw(
            drawOnFloor(elements, { pet, act, bubble, floatColumns: FLOAT_COLUMNS, floatRows: ROWS.float, margin, bowl, words, footerRows: FOOTER, windowRows: rows }),
          )}</div>`
      const open = pane
        ? stage.draw(
            drawOverPane(elements, drawFeedPane(elements, pet, bowl, words, actions), {
              pet,
              act,
              bubble,
              bodyColumns: columns,
              rows: PANE_ROWS.feed,
              scroll: { offset: 0, bodyRows: PANE_ROWS.feed },
            }),
          )
        : ''
      const body = `${talk.join('')}${spinner}<div class="row"> </div>${open}${prompt.join('')}`
      return titled(
        `<div class="terminal${isLifted ? ' lift' : ''}" style="height:${size.y}px;margin:0 ${CHAR.width}px"><div style="position:absolute;bottom:0;left:0;right:0">${body}</div>${beside}${over(ms)}</div>`,
      )
    },
  }
}

const blank = '<div class="row"> </div>'
const said = (text: string) => `${blank}<div class="row"><span class="said">❯ ${text} </span></div>`
const did = (what: string, result: string, look: 'good' | 'bad' = 'good') =>
  `${blank}<div class="row"><span class="${look}">●</span> ${what}</div><div class="row"><span class="faint">  ⎿  </span>${look === 'bad' ? `<span class="bad">${result}</span>` : `<span class="faint">${result}</span>`}</div>`
const told = (text: string) => `${blank}<div class="row">● ${text}</div>`

const FIX = 'the login loops back to itself, fix it and commit'

/** A whole turn: a prompt it grumbles at, an error, a commit it nearly likes, and a ball of dark light at the end. */
const work = (): Scene =>
  terminalScene('fire-fox', { rows: 24, isLifted: true }, 24_900, 48_200, [
    [0, { say: 'Hmph. The brat is back. My cage was quieter without you.' }],
    [1_800, { type: FIX }],
    [3_400, { say: null }],
    [4_500, { typed: '', add: said(FIX), isWorking: true, say: 'Another seal on another gate. I know how the gate feels.', mood: 'idle' }],
    [7_700, { say: null }],
    [8_700, { add: did('<b>Bash</b>(npm test)', '2 failed, 41 passed', 'bad'), mood: 'sad', say: 'An error? I have levelled mountains for less. Fix it.' }],
    [12_200, { mood: 'idle', say: null }],
    [13_000, { add: did('<b>Update</b>(src/auth/session.ts)', 'Added 3 lines, removed 1 line') }],
    [14_600, { add: did('<b>Bash</b>(npm test)', '43 passed') }],
    [15_800, { add: did('<b>Bash</b>(git commit -m "fix: keep the session")', '1 file changed'), mood: 'happy', say: 'Sealed. Good. Seals are only bad when I am inside them.' }],
    [19_600, { add: told('Fixed and committed. The session was read before it was saved.'), isWorking: false, mood: 'special', say: null }],
    [23_480, { mood: 'idle' }],
  ])

/** The menu opens, and what is picked lands in the bowl. */
const feed = (): Scene =>
  terminalScene('beaver', { rows: 23 }, 12_000, 3_000, [
    [600, { type: '/sidelings feed' }],
    [2_000, { typed: '', pane: true }],
    [5_200, { tokens: 53_000, mood: 'eat' }],
    [8_200, { pane: false, mood: 'happy', add: said('/sidelings feed') + `<div class="row"><span class="faint">  ⎿  ${words.pickFood}</span></div>` }],
    [10_400, { mood: 'idle' }],
  ])

const CAT = 'grumpy-cat'
/** When it is clicked: slowly, and then in a row, each click as long after the last. The third slow one brings a bubble. */
const SLOW = [600, 2_040, 3_480] as const
const CLOSED_MS = 6_200
const FAST = { from: 7_200, everyMs: 160 } as const
/** How long its last line is there before all begins again. */
const LAST_WORD_MS = 3_200

/** What clicks on the pet bring, by the mod's own counting: joy, a bubble, pain, its grave, and the way back. */
function clickedThrough(pet: Creature): { cues: Cue[]; presses: number[]; buriedAt: number; lengthMs: number } {
  const { petted, hurt, risen } = pet.animations
  let roll = 0
  const clicks = createClicks(() => roll)
  // It was clicked before, so that the bubble is due at the last slow one.
  for (let n = SLOW.length; n < BUBBLE_RANGE[0]; n += 1) clicks.click(-Infinity)

  const cues: Cue[] = []
  const presses: number[] = []
  let restAt = Infinity
  for (let n = 0; ; n += 1) {
    const at = SLOW[n] ?? FAST.from + (n - SLOW.length) * FAST.everyMs
    if (restAt < at) cues.push([restAt, { mood: 'idle' }])
    if (n === SLOW.length) cues.push([CLOSED_MS, { say: null }])
    // The next bubble is far off, and the grave near.
    roll = n === SLOW.length - 1 ? 0.99 : 0
    const answer = clicks.click(at)
    presses.push(at)
    if (answer === 'grave') {
      const risesAt = at + RISE_AFTER_MS
      const backAt = risesAt + lengthOf(risen)
      cues.push([at, { mood: 'grave' }], [risesAt, { mood: 'risen' }], [backAt, { mood: 'idle', say: "That's one life gone. Eight left. You'll get the bill." }])
      return { cues, presses: [...presses, CLOSED_MS], buriedAt: at, lengthMs: backAt + LAST_WORD_MS }
    }
    if (answer === 'hurt') cues.push([at, { mood: 'hurt' }])
    else if (answer === 'joy') cues.push([at, { mood: 'petted', hasBurst: true }])
    else cues.push([at, { mood: 'petted', say: 'Two strokes. The third one costs a finger.' }])
    restAt = at + (answer === 'hurt' ? lengthOf(hurt) : answer === 'joy' ? burstMsOf(petted) : lengthOf(petted))
  }
}

/** Where the pointer is, in pixels from the lower right corner of the terminal, and from when it goes there. */
type Stop = readonly [ms: number, right: number, bottom: number]

/** The mouse pointer on its way between the stops, with a ring for each press. */
function drawPointer(ms: number, stops: readonly Stop[], presses: readonly number[]): string {
  const next = stops.findLastIndex(([from]) => from <= ms)
  const [from, right, bottom] = stops[next] ?? [0, 0, 0]
  const [, oldRight, oldBottom] = stops[next - 1] ?? [0, right, bottom]
  const way = Math.min(1, (Math.floor((ms - from) / POINTER.frameMs) * POINTER.frameMs) / POINTER.moveMs)
  const eased = way * way * (3 - 2 * way)
  const place = `right:${Math.round(oldRight + (right - oldRight) * eased)}px;bottom:${Math.round(oldBottom + (bottom - oldBottom) * eased)}px`
  const step = presses.map(at => Math.floor((ms - at) / POINTER.stepMs)).find(since => since >= 0 && since < POINTER.rings.length)
  const ring = step === undefined ? '' : `<circle class="press" r="${POINTER.rings[step]}"/>`
  return `<svg class="pointer" style="${place}">${ring}<path d="${POINTER.shape}"/></svg>`
}

/** Somebody clicks the pet, and does not stop. */
const clicks = (): Scene => {
  const { cues, presses, buriedAt, lengthMs } = clickedThrough(creature(CAT))
  const onPet = [35, 52] as const
  const stops: Stop[] = [
    [0, ...onPet],
    [CLOSED_MS - 800, 130, 148],
    [CLOSED_MS + 300, ...onPet],
    [buriedAt + 500, 150, 70],
    [lengthMs - POINTER.moveMs - 200, ...onPet],
  ]
  const talk =
    said('where do the colours live?') + told('In src/theme.ts, all of them.') +
    said('add a dark theme') + did('<b>Write</b>(src/theme.ts)', 'Wrote 24 lines') + did('<b>Bash</b>(npm test)', '18 passed') + told('The dark theme is in.')
  return terminalScene(CAT, { rows: 24, columns: 80, over: ms => drawPointer(ms, stops, presses) }, lengthMs, 48_200, [[0, { add: talk }], ...cues])
}

const CARD_COLUMNS = 72
/** The character card, with the pet idling on it. */
const card = (): Scene => {
  const pet = creature('grumpy-cat')
  const stage = new Stage('terminal')
  const elements = terminalElements
  const size = px(CARD_COLUMNS, PANE_ROWS.card)
  let before = 0
  return {
    width: size.x,
    height: size.y,
    lengthMs: 8_000,
    draw(ms) {
      stage.advance(ms - before)
      before = ms
      const since = Date.UTC(2026, 11, 16)
      const drawn = drawCard(elements, {
        pet,
        words,
        since,
        art: drawCardArt(elements, pet, { mood: 'idle', id: 0 }),
        columns: CARD_COLUMNS,
        rows: PANE_ROWS.card,
        limit: PANE_ROWS.card,
        spacing: spacingIn(PANE_ROWS.card),
        feed: nothing,
        close: nothing,
      })
      return `<div class="terminal" style="height:${size.y}px">${stage.draw(drawn)}</div>`
    },
  }
}

const PANEL = { width: 640, height: 480, columns: 84 } as const
/** Into its walk, where the duck is just setting off. */
const WALKED_MS = 12_600
const RENAME = 'rename the button and run the tests'

/** The pet strolls above the prompt of the editor, stops to speak and goes on. */
const panel = (): Scene => {
  const pet = creature('rubber-duck')
  const elements = panelElements as Elements['vscode']
  const stage = new Stage('panel')
  const stroll = createStroll()
  const at = play([
    [0, { add: `<div class="asked">${RENAME}</div>`, isWorking: true }],
    [1_500, { add: '<div class="step"><b>Edit</b> <code>src/ui/SaveButton.tsx</code></div>' }],
    [4_200, { add: '<div class="step bad"><b>Bash</b> <code>npm test</code><br><span class="bad">1 failed, 17 passed</span></div>', mood: 'sad', say: 'What did you expect, and what came out instead?' }],
    [8_800, { mood: 'idle', say: null }],
    [11_000, { add: '<div class="step"><b>Bash</b> <code>npm test</code><br><span class="faint">18 passed</span></div>' }],
    [12_600, { add: '<div>Renamed, and the tests pass again.</div>', isWorking: false, mood: 'special' }],
    [17_100, { mood: 'happy', say: 'What would break first, and shall we look there together?' }],
  ], 48_200)
  const actions = { feed: nothing, stats: nothing, pets: nothing, profile: nothing, pet: nothing, sleep: nothing, wake: nothing, settings: nothing, fold: nothing, hush: nothing }
  // It has walked already when the scene begins.
  drawPetBand(elements, { pet, act: { mood: 'idle', id: 0 }, bubble: null, bowl: { tokens: 0, days: {} }, words, columns: PANEL.columns, stroll, now: 0, actions })
  return {
    width: PANEL.width,
    height: PANEL.height,
    lengthMs: 21_000,
    draw(ms) {
      const { act, bubble, tokens, talk, since } = at(ms)
      stage.pictureMs = ms - since
      const now = WALKED_MS + ms
      const band = drawPetBand(elements, { pet, act, bubble, bowl: { tokens, days: {} }, words, columns: PANEL.columns, stroll, now, actions })
      stage.strollMs = REDRAW_MS - (stroll.redrawIn(now) ?? REDRAW_MS)
      return `<div class="panel" style="height:${PANEL.height}px"><div class="tab">Claude Code</div><div class="talk">${talk.join('')}</div><div class="band">${stage.draw(band)}</div><div class="ask faint">Ask Claude…</div></div>`
    },
  }
}

const PAIR = { columns: 60, rows: 17, gap: 12 } as const
const ASKED = 'fix the login'
/** What two creatures with nothing in common say of the same few moments, all of it their own lines. */
const PAIRED: Readonly<Record<string, { hello: string; error: string; done: string; pet: string }>> = {
  'grumpy-cat': {
    hello: 'You again. It was so nice here without anyone.',
    error: 'I knew about that error. I preferred to watch.',
    done: 'Finished? One star. The review is already up.',
    pet: 'You stroke like you code. No plan, and it shows.',
  },
  axolotl: {
    hello: 'You came! I told everybody you would! Well, the lamp.',
    error: 'An error! My first one up close. May I take a photo?',
    done: 'Finished! Well done, us! What were we doing?',
    pet: 'Stroked on my very first day! That must be a promotion.',
  },
}
/** The same turn beside two creatures, in one picture, as two would drift apart. */
const characters = (): Scene => {
  const lengthMs = 17_600
  const windows = Object.entries(PAIRED).map(([id, says]) =>
    terminalScene(id, { rows: PAIR.rows, columns: PAIR.columns, isLifted: true }, lengthMs, 48_200, [
      [0, { say: says.hello }],
      [2_600, { type: ASKED }],
      [3_600, { typed: '', say: null, add: said(ASKED), isWorking: true }],
      [4_800, { add: did('<b>Bash</b>(npm test)', '2 failed', 'bad'), mood: 'sad', say: says.error }],
      [8_400, { mood: 'idle', say: null }],
      [9_200, { add: did('<b>Bash</b>(npm test)', '43 passed'), isWorking: false, mood: 'happy', say: says.done }],
      [12_600, { mood: 'idle', say: null }],
      [13_400, { mood: 'petted', say: says.pet }],
      [15_400, { mood: 'idle' }],
    ]),
  )
  const width = windows.reduce((sum, window) => sum + window.width, PAIR.gap * (windows.length - 1))
  return {
    width,
    height: Math.max(...windows.map(({ height }) => height)),
    lengthMs,
    draw: ms => `<div class="pair" style="gap:${PAIR.gap}px">${windows.map(window => `<div style="width:${window.width}px">${window.draw(ms)}</div>`).join('')}</div>`,
  }
}

const EGG_SCREEN = { columns: 60, rows: 17, /** It rocks before somebody clicks it. */ restMs: 2_600 } as const
/** An egg rocks, shakes and cracks. Who is in it is not told, nor are the shadows of the others shown. */
const egg = (): Scene => {
  const stage = new Stage('terminal')
  const size = px(EGG_SCREEN.columns, EGG_SCREEN.rows)
  const dots = { width: EGG_SCREEN.columns * CELL_WIDTH, height: EGG_SCREEN.rows * CELL_HEIGHT, scale: 1 } as const
  // Any will do: until the egg is open, nothing of it is drawn.
  const inside = { creature: creature(CAT), shadows: [], target: 0 }
  return {
    width: size.x,
    height: size.y,
    lengthMs: EGG_SCREEN.restMs + OPENING_MS,
    draw(ms) {
      const into = ms - EGG_SCREEN.restMs
      const { grid, palette } = into < 0 ? restingEggAt(ms, dots) : sceneAt(into, { ...inside, ...dots, turn: into })
      return `<div class="terminal" style="height:${size.y}px">${stage.draw(drawGrid(terminalElements, grid, palette))}</div>`
    },
  }
}

const GALLERY = { width: 720, height: 320, /** From one creature's big scene to the next one's. */ stagger: 350, restMs: 700 } as const
/** Those shown in the README. The rest are for the person to find, so there are as many question marks. */
const KNOWN = ['rubber-duck', 'beaver', 'grumpy-cat', 'dragon'] as const
const UNKNOWN = [
  '....AAAAAA....',
  '..AAAAAAAAAA..',
  '..AAA....AAA..',
  '..AA......AA..',
  '..........AA..',
  '.........AAA..',
  '.......AAAA...',
  '......AAA.....',
  '......AA......',
  '......AA......',
  '..............',
  '......AA......',
  '......AA......',
  '..............',
  '..............',
  '..............',
]
/** A few creatures with their big scenes, and the rest as a riddle. */
const creatures = (): Scene => {
  const stage = new Stage('terminal')
  const figure = (drawing: string, name: string, stars: string, look = '', colour = '') => `<figure class="${look}"><div class="terminal">${drawing}</div><b>${name}</b><span style="color:${colour}">${stars}</span></figure>`
  // Read once: the frames of only one creature are kept, so reading them in `draw` would build all of them each time.
  const pets = KNOWN.map(id => {
    const pet = creature(id)
    return { pet, special: pet.animations.special, rest: pet.acts.breathe[0] }
  })
  const riddles = KNOWN.map(() => figure(stage.draw(drawGrid(terminalElements, UNKNOWN, { A: '#5a5a68' })), '???', '&nbsp;', 'riddle')).join('')
  return {
    width: GALLERY.width,
    height: GALLERY.height,
    lengthMs: 7_200,
    draw(ms) {
      const figures = pets.map(({ pet, special, rest }, index) => {
        const into = ms - GALLERY.restMs - index * GALLERY.stagger
        const isOn = into >= 0 && into < lengthOf(special)
        const { grid } = isOn ? stepAtTime(special, into) : rest
        return figure(stage.draw(drawGrid(terminalElements, grid, pet.palette)), petName(pet, words.language), starsOf(pet), '', TIERS[pet.rarity])
      })
      return `<div class="gallery">${figures.join('')}${riddles}</div>`
    },
  }
}

export const SCENES: Readonly<Record<string, () => Scene>> = { terminal: work, clicks, feed, card, panel, creatures, characters, egg }
