import type { EngineInterface } from 'claude-code'

/**
 * Whether the window is known to have the focus, so that somebody may be there. The host
 * tells it of terminals that report it. Of the others, the desktop app and VS Code it
 * says that it does not know, or nothing, which counts as nobody.
 */
export async function isWatched($: EngineInterface): Promise<boolean> {
  return (await $.state.get({ plugin: 'engine', key: 'focus' })).value === 'focused'
}
