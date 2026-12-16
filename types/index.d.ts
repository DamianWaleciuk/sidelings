export type Mood = 'idle' | 'work' | 'happy' | 'sad' | 'sleep'

/** What the pet is doing. `id` grows with every change, so a repeated mood restarts its animation. */
export type Act = { mood: Mood; id: number }

/** What the pet is saying. `id` tells one bubble from the next, so a late click closes only its own. */
export type Bubble = { text: string; id: number }

declare module 'claude-code' {
  interface PluginState {
    sidelings: { act: Act; bubble: Bubble | null }
  }
}
