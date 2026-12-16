export type Mood = 'idle' | 'work' | 'happy' | 'sad' | 'sleep'

/** What the pet is doing. `id` grows with every change, so a repeated mood restarts its animation. */
export type Act = { mood: Mood; id: number }

declare module 'claude-code' {
  interface PluginState {
    sidelings: { act: Act }
  }
}
