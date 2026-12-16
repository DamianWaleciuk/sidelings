# Sidelings

A Claude Code mod: little pets drawn in braille dots that sit beside the prompt and react to the work.
For other people to install, so keep the code small, typed and tested. Talk to the owner in Polish; code and comments are in English.

## Commands

- `npm run new -- <id>`: adds `src/creatures/catalog/<id>/` from a starter drawing and rebuilds the registry. Run it with no id after deleting a creature.
- `npm run preview -- <id>`: writes `.preview/<id>.png` (every pose) and `.gif` (every animation), and lists colour clashes.
- `npm run check`: types, `claude plugin validate`, `claude plugin test`. Run it before calling anything done.
- Try it live: `claude --plugin-dir .`, then `/sidelings pl | en | mute | unmute | happy | sad | work | sleep | idle`.

`npm run check` needs `.claude-plugin/types/`, which Claude Code writes the first time it loads the mod with `--plugin-dir`.

## Layout

Feature first: a folder in `src/` per feature, holding its logic and its drawing together. No domain/data/presentation layers; the features are too small for them.

- `hooks/`: the entry. `register.tsx` wires Claude Code events to the features and places the drawings; `command.ts` answers `/sidelings`.
- `src/creatures/`: what a pet looks like. `model/` is plain logic (`recipe.ts` builds all frames and animations, `paint.ts` turns dots into characters), `catalog/` has a folder per creature and a generated `index.ts`.
- `src/personalities/`: the lines, one file per personality, typed so that no language or occasion can be missing.
- `src/mood/`: what the pet does, and `Pet.tsx`, which plays it.
- `src/speech/`: what the pet says, and `Bubble.tsx`.
- `src/settings/`: what is remembered between sessions, in `$.store`.
- `src/shared/`: what several features need. Keep it small.
- `types/index.d.ts`: the contract for what is kept in `$.state`.

Rules:

- Imports go one way: `hooks` > `mood` > `speech` > `settings`, `creatures` > `personalities`. A feature never imports from `hooks`.
- Logic that needs no `$` goes in a file of its own, with a test. Only code that must touches `$`.
- Functions that take `$` must be top-level declarations, and each `$.state` value is declared and read in the file that owns it: `validate` refuses the rest.
- The `.tsx` files in `src/` run on the drawing surface, so no hook runs per frame. Clicks come back as `ui.message`.

## Drawing a creature

Never write frames by hand. A recipe is the LEFT HALF of the sitting pose, the eye position and, if wanted, rows for `sad` and `twitch`.

- The standard size is a half of 10 dots by 16 to 24 rows; the row count is a multiple of 4. The builder adds 4 rows for the hop.
- One character is 2 by 4 dots and has ONE colour. Keep eyes, cheeks and nose in different characters; `preview` reports clashes.
- Outlines read better than filled shapes.
- Draw everything ourselves. No art from asciiart.eu (personal use only) and none that copies `/buddy`.

## Versions and commits

- The version in `plugin.json` comes from git: the latest `vX.Y.Z` tag plus one patch per commit since. Never edit it by hand. People who installed the mod get an update only when it changes.
- A pre-commit hook writes it. `npm install` turns the hook on.
- New release: `git tag vX.Y.0`, then push the tag too (`git push origin main vX.Y.0`). The next commit carries `X.Y.1`.
- Commits follow Conventional Commits with a subject of at most 50 characters, and carry no AI attribution or session links.

## Decided

- Everything is local (`$.store`). No Supabase until there is syncing, trading or a ranking; keep storage behind its own module.
- Lines come from written pools by personality, never from a model: no tokens spent. Polish and English, with a test that neither lacks a line.
- The bubble sits above the pet, flush with the right edge, in a plain round frame of the pet's outline colour. The frame is drawn in characters, so its arrow is one unbroken line with the border.
- A bubble must never be in the way: a click on it closes it, it closes itself after 8 s, and unasked the pet speaks at most once a minute.
- The end of a turn is not a success: `done` lines say it is over, never that it worked.
- Lines avoid assuming the reader's gender, which Polish makes easy to slip on.
- A cell taller than the prompt is cut, so the pet floats up from a one-row cell.

## Proposed, not confirmed by the owner

- Rarity 1 to 5 stars: 55 / 27 / 12 / 5 / 1 %, five stars at the latest on roll 60. Duplicates give XP.
- XP grows a pet, points buy eggs. Earned by turns over 30 s, passing tests and fixed errors, capped per hour; never by the number of prompts.

## Next

1. XP and levels, safe with several sessions writing at once (`ifVersion`).
2. Eggs and rolling, once there are five creatures, one per rarity.
3. Messages from other sessions.
4. README with a recording, licence, publishing.
