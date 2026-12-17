/** `bored` comes before `sleep`, a nap, when nothing happens; `grumpy` is about work it dislikes; `eat` is being fed; `special` is its one big scene; `bedtime`, `lightsOut` and `bed` follow when the person puts the pet to bed. */
export type Mood = 'idle' | 'bored' | 'grumpy' | 'work' | 'eat' | 'happy' | 'special' | 'sad' | 'sleep' | 'bedtime' | 'lightsOut' | 'bed'

/** What the pet is doing. `id` grows with every change, so a repeated mood restarts its animation. */
export type Act = { mood: Mood; id: number }

/** What the pet is saying. `id` tells one bubble from the next, so a late click closes only its own. One that `stays` waits for a click. */
export type Bubble = { text: string; id: number; stays?: boolean }

/** A part of the room for bubbles that the terminal draws over: from the right edge, and up from what is stacked on the prompt. */
export type Cut = { right: number; columns: number; bottom: number; rows: number }

declare module 'claude-code' {
  interface PluginState {
    sidelings: { act: Act; bubble: Bubble | null; isInPane: boolean; statusRows: number; agentRows: number; beat: number; cuts: Cut[] }
  }
}
