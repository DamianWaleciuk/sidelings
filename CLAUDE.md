# Sidelings

A Claude Code mod: little pets drawn in braille dots that sit beside the prompt and react to the work.
For other people to install, so keep the code small, typed and tested. Talk to the owner in Polish; code and comments are in English.

## Commands

- `npm run new -- <id>`: adds `src/creatures/catalog/<id>/` from a starter drawing and rebuilds the registry and the number of creatures in the README. Run it with no id after deleting a creature, and take its import and its line in `OWN` out of `tests/reactions.test.ts`, which does not load otherwise.
- `npm run preview -- <id>`: writes `.preview/<id>.png` (every pose), `.gif` (every animation), `-burst.png` and `-burst.gif` (its burst, step by step and playing) and `-food.png` (its menu), and lists colour clashes. Without an id it does every creature and opens a page with all of them. None of it is in git.
- `npm run media [-- <scene>]`: makes the GIFs of the README again in `media/`, with the drawing code of the mod and a Chrome or Edge of the computer. `-- <scene> --at <ms>` writes one moment of it to `.preview/`. `icon` and `social` are still: the icon of the plugin, and the picture GitHub shows with a link, which is uploaded by hand in the settings of the repository. Run it after a change to how something on them looks.
- `npm run check`: types, that no creature draws while it loads, that git holds no more files than allowed, `claude plugin validate`, `claude plugin test`. Run it before calling anything done. `npx tsx scripts/check-load.ts --all` tells how much each creature does while it loads.
- Try it live: `claude --plugin-dir .`, then `/sidelings feed [amount] | punish [amount] | stats | profile | pets [name | hide] | settings | pet | sleep | wake | language [name] | gender [he | she | any] | happy | special | sad | bored | eat | work | idle | petted | hurt | grave | risen`.

`npm run check` needs `.claude-plugin/types/`, which Claude Code writes the first time it loads the mod with `--plugin-dir`.

## Layout

`hooks/register.tsx` is the entry and only wires: which event of Claude Code calls what. The rest is in `src/`:

| Folder | What is in it |
| --- | --- |
| `src/command.ts` | reads what is typed after `/sidelings` and answers it |
| `src/screens/` | a file for each place of Claude Code that is drawn in: gathers what it shows and what its buttons do, and has `ui/` draw it |
| `src/actions/` | what commands and buttons both do: `panes.ts` opens and closes panes, `pets.ts` chooses, hides and clears, `feeding.ts`, `egg.ts` |
| `src/ui/` | drawing: `terminal/` (and the desktop app), `panel/` (VS Code), `panes/` (menu, settings, card, profile, list), `styles/` for all looks |
| `src/pet/` | what the pet does (`mood.ts`, `clicking.ts`), says (`speech.ts`, `question.ts`, `remark.ts`) and notices (`awareness/`), and which one is out (`collection.ts`) |
| `src/click-rules.ts` | all numbers of clicking |
| `src/food/`, `src/settings.ts` | the bowl, portions and prices; what is remembered between sessions |
| `src/pet/growth/`, `src/pet/hatching.ts`, `src/exp-rules.ts` | EXP, levels and eggs; `src/ui/hatch/` is how an egg opens, for all surfaces |
| `src/profile/`, `src/stored.ts`, `src/day.ts` | what the person did with Claude, for `/sidelings profile`; a safe change of a stored value; local days |
| `src/creatures/` | `model/` is how they are built, `catalog/<id>/` each creature: drawing, lines, menu, scenes |
| `src/words/`, `src/language.ts` | menus and answers in seven languages |
| `types/index.d.ts` | what is kept in `$.state` |
| `tests/` | a file per area |

Why things are as they are, what the owner decided and which file does what is in `.claude/rules/`, a file per area. Each loads by itself once a file of its area is read; before planning a change there, read it. Record a new decision in the file of its area, not here. What comes next, with the plans and designs, is in `docs/`, which only the owner has: it is not in git, so refer to nothing there from what is.

Rules:

- Imports go one way: `hooks` > `command`, `screens` > `actions` > `ui` > `pet` > `food`, `profile`, `settings`, `stored`, `day` > `words` > `creatures` > `language`, `text-width`, `click-rules`, `exp-rules`. The surfaces in `ui/` never import from each other.
- Somebody may have no pet at all, only an egg: ask `isAway($)` before anything that needs one.
- Drawing (`ui/`) takes what it shows and what its buttons do as arguments: no `$` there. No looks in the drawing code either: they have a name in `src/ui/styles/`. Where none there fits, ask the owner before adding one.
- Logic that needs no `$` goes in a file of its own, with a test. Only code that must touches `$`.
- Functions that take `$` must be top-level declarations, and each `$.state` value is declared and read in the file that owns it: `validate` refuses the rest.
- Everything is local (`$.store`). No Supabase until there is syncing, trading or a ranking; keep storage behind its own module.
- The README tells how many creatures there are (`npm run new` keeps the number right) but shows only a few and never names the others: they are to be discovered.
- Which creature is out can change at any time: ask `currentPet($)`, never take one from the catalog.
- Only the start of the prompt, short notes of events with file names, the start of Claude's answer without its code and the local day and time ever go to the model: never commands, output or file contents. No token is spent but from the bowl.

## Being installed

- The repository is its own marketplace (`.claude-plugin/marketplace.json`), so what is pushed to `main` is what people install. It is made to pass the checks of Anthropic's directory.
- No `package-lock.json` in git: with one beside `package.json`, Claude Code installs our development tools for everybody who installs the mod, and the directory holds the plugin for a reviewer. So the versions in `package.json` are exact.
- Pictures in the README are in Markdown, not `<img>`, and at most 512 files and nothing but images over 256 KiB are in git: the directory asks for it, and `npm run check` refuses more files (`scripts/check-files.ts`).
- What is sent or stored is told in `PRIVACY.md` and the README: change them together with the code.

## Versions and commits

- The version in `plugin.json` comes from git: the latest `vX.Y.Z` tag plus one patch per commit since. Never edit it by hand. People who installed the mod get an update only when it changes.
- A pre-commit hook writes it. `npm install` turns the hook on.
- New release: `git tag vX.Y.0`, then push the tag too (`git push origin main vX.Y.0`). The next commit carries `X.Y.1`.
- Commits follow Conventional Commits with a subject of at most 50 characters, and carry no AI attribution or session links.
