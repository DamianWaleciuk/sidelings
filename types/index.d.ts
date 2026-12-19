/** `bored` comes before `sleep`, a nap, when nothing happens; `grumpy` is about work it dislikes; `eat` is being fed; `special` is its first big scene and `encore` its second; `bedtime`, `lightsOut` and `bed` follow when the person puts the pet to bed; `petted`, `hurt`, `grave` and `risen` are what clicks bring. */
export type Mood = 'idle' | 'bored' | 'grumpy' | 'work' | 'eat' | 'happy' | 'special' | 'encore' | 'sad' | 'sleep' | 'bedtime' | 'lightsOut' | 'bed' | 'petted' | 'hurt' | 'grave' | 'risen'

/** What the pet is doing. `id` grows with every change, so a repeated mood restarts its animation. `hasBurst` is joy with the burst of the creature over its head. */
export type Act = { mood: Mood; id: number; hasBurst?: boolean }

/** What the pet is saying. `id` tells one bubble from the next, so a late click closes only its own. One that `stays` waits for a click. */
export type Bubble = { text: string; id: number; stays?: boolean }

/** A bubble with the id of the creature that says it, as another one may come out while it is open. */
export type SpokenBubble = Bubble & { pet: string }

/** A part of the room for bubbles that the terminal draws over: from the right edge, and up from what is stacked on the prompt. */
export type Cut = { right: number; columns: number; bottom: number; rows: number }

/** The large egg on the screen: whole, opening, or with its creature there to see. `id` is another for each click that begins something, `isFirst` whether the person has no other pet. */
export type Hatching = { phase: 'egg' | 'hatching' | 'shown'; creature?: string; isFirst: boolean; id: number }

/** What the settings can clear; `all` is the pets with the level and EXP. */
export type Clearable = 'use' | 'together' | 'all'

declare module 'claude-code' {
  interface PluginState {
    sidelings: { act: Act; bubble: SpokenBubble | null; isInPane: boolean; hasSurvey: boolean; statusRows: number; agentRows: number; beat: number; cuts: Cut[]; clearing: Clearable | null; hatching: Hatching | null; onCard: string | null }
  }
}
