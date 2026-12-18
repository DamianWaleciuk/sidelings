import { test as base } from 'claude-code/testing'

/**
 * How long a test may run. Each loads the whole mod again, half a second by itself, and all files run at once: on a
 * busy computer that alone takes longer than the 5 s of the kit. The clocks in the tests are mocked, so nothing waits for real.
 */
const TIMEOUT_MS = 30_000

/** `test` of the kit, with time for a busy computer. */
export const test: typeof base = (name, ...rest) => {
  const [options, body] = rest.length === 1 ? [{}, rest[0]] : rest
  base(name, { timeoutMs: TIMEOUT_MS, ...options }, body)
}
