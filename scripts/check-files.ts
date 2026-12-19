/** Refuses more files in git than the directory of plugins takes, with those about to be added. Not a test of the mod, as those can import nothing but the mod. */
import { execFileSync } from 'node:child_process'
import { join } from 'node:path'

const MOST_FILES = 512

const count = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { cwd: join(import.meta.dirname, '..'), encoding: 'utf8' }).split('\0').length - 1
if (count > MOST_FILES) {
  console.error(`${count} files are in git, and the directory of plugins takes ${MOST_FILES} at most: put small ones together, see "Being installed" in CLAUDE.md.`)
  process.exitCode = 1
}
