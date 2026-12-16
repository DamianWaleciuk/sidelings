# Sidelings

A Claude Code mod: little pets drawn in braille dots that sit beside the prompt and react to the work.
For other people to install, so keep the code small, typed and tested. Talk to the owner in Polish; code and comments are in English.

## Commands

- `npm run new -- <id>`: adds `src/creatures/catalog/<id>/` from a starter drawing and rebuilds the registry. Run it with no id after deleting a creature.
- `npm run preview -- <id>`: writes `.preview/<id>.png` (every pose) and `.gif` (every animation), and lists colour clashes.
- `npm run check`: types, `claude plugin validate`, `claude plugin test`. Run it before calling anything done.
- Try it live: `claude --plugin-dir .`, then `/sidelings feed [amount] | punish [amount] | stats | settings | pet | sleep | wake | personality <name or description> | happy | sad | work | idle`.

`npm run check` needs `.claude-plugin/types/`, which Claude Code writes the first time it loads the mod with `--plugin-dir`.

## Layout

`hooks/register.tsx` is the entry and only wires: which event of Claude Code calls what. The rest is in `src/`, split by the question a change starts from:

| To change | Go to |
| --- | --- |
| the pet or bubble in the terminal and the desktop app | `src/ui/terminal/`: `beside-prompt.tsx` and `over-pane.tsx` place them, `standing-pet.tsx` puts them together, `Pet.tsx` and `Bubble.tsx` draw them, `messages.ts` is what their clicks send |
| the pet, bubble or buttons in the VS Code panel | `src/ui/panel/`: `band.tsx` lays it out, `bubble.ts` draws the bubble, `click-area.tsx` makes pictures clickable, `feed.tsx` is the menu as cards, `svg.ts` turns animations into pictures, `walk.ts` and `stroll.ts` are the stroll |
| the menu or the settings | `src/ui/panes/`: `feed.tsx` (but `src/ui/panel/feed.tsx` in VS Code), `settings.tsx` |
| how words are laid out in a bubble, or a still drawing in braille | `src/ui/bubble-layout.ts`, `src/ui/grid.tsx`: shared by the surfaces |
| what `/sidelings` answers, and what buttons do | `src/command.ts` |
| what the pet does, and when | `src/pet/mood.ts`, and `lamp.ts` for the lamp at bedtime |
| whether the pet is beside the prompt or in a pane | `src/pet/place.ts` |
| what the pet says, and when | `src/pet/speech.ts`, and `line.ts` for picking a written line |
| its own words, through Haiku | `src/pet/question.ts` is what is asked, `remark.ts` the call, paid from the bowl |
| what it notices about the work | `src/pet/awareness/`: plain rules on prompts, commands, error streaks and files; no `$`, nothing stored |
| its written lines and character | `src/personalities/<name>/`; occasions are required, topics may be left out |
| how a creature looks | `src/creatures/catalog/<id>/`; `model/` builds all frames from it (`recipe.ts`) and turns dots into characters (`paint.ts`) |
| foods, the bowl, prices | `src/food/`: `foods.ts`, `bowl.ts` (shared by all sessions, in `$.store`), `costs.ts` (the prices of Haiku) |
| what is remembered between sessions | `src/settings.ts` |
| what is kept in `$.state` | `types/index.d.ts` |

Tests are in `tests/`, a file per area: `panel` for VS Code, `speech`, `mood` and `bed` for the terminal, `remark` for its own words.

Rules:

- Imports go one way: `hooks` > `command` > `ui` > `pet` > `food`, `settings`, `creatures` > `personalities`. The surfaces in `ui/` never import from each other.
- Drawing is in `ui/` and takes what it shows and what its buttons do as arguments: no `$` there.
- Logic that needs no `$` goes in a file of its own, with a test. Only code that must touches `$`.
- Functions that take `$` must be top-level declarations, and each `$.state` value is declared and read in the file that owns it: `validate` refuses the rest.
- `Pet.tsx` and `Bubble.tsx` run on the drawing surface, so no hook runs per frame. Clicks come back as `ui.message`.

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
- The pet speaks English only. Prompts are still read in Polish too (`src/pet/awareness/prompt.ts`).
- Lines come from written pools by personality. A fed pet comments on the work in its own words instead, through Haiku (`$.model.complete`, on the account of the session); the pools stay as the fallback and for greetings and petting. Chosen over a model of our own: about 850 tokens a remark by estimate, so cents a month.
- Feeding is the only switch and the only budget: the person puts tokens in the bowl, the pet spends them on remarks, and the emptier the bowl the rarer they are (1, 3, then 10 minutes). Nothing is bought: say so wherever tokens are given. Hungry, it makes no remarks and only says that it is, and how to feed it: when greeting or petted, and otherwise at most every ten minutes. No falling ill, and no XP for being fed.
- `punish` takes tokens back. `sleep` puts the pet to bed until woken, in every session: no remarks, nothing spent.
- No hook waits for a remark. Only the start of the prompt and short notes of events with file names are sent: never commands, output or file contents.
- The bubble sits above the pet, flush with the right edge, in a plain round frame of the pet's outline colour. The frame is drawn in characters, so its arrow is one unbroken line with the border.
- Where the model gives no answer, jokes about the work come from rules. To add one: a topic in `personality.ts`, a rule in `src/pet/awareness/`, lines in each personality.
- The same topic is joked about at most once in ten minutes. Never claim tests passed: a piped command exits cleanly even when they failed.
- A bubble must never be in the way: a click on it closes it, a written line closes itself after 8 s, and unasked a full pet speaks at most once a minute.
- What the pet says in its own words stays until clicked, so that it can be read. Until then nothing takes its place and no new remark is paid for.
- The end of a turn is not a success: `done` lines say it is over, never that it worked.
- Lines avoid assuming the reader's gender.
- A cell taller than the prompt is cut, so the pet floats up from a one-row cell.
- The pet and its bubble are always on top. The terminal cuts what floats at the edge of a pane above the prompt, so there our pane draws the pet itself, in its corner, and the one beside the prompt is gone until the pane closes.
- The terminal gives what floats 8 rows above the prompt and 40 columns, fewer rows in a low window (6 of 18, 4 of 12). So a bubble has two lines of 36, an arrow one row high and no close mark.
- The VS Code panel has nothing beside the prompt and runs no `Client`, so there the pet sits in the band above it (`AbovePrompt`), as pictures (SVG) that play by themselves. It strolls, and stops where it is while it speaks. The buttons for feeding and sleep are in a row at the top, the tokens in the bowl at the foot, and a cog for the settings in the top right corner, no higher than the buttons: the editor cuts what rises to its own caption; in the terminal the commands do that. The editor frames every band and names its plugin; that is not ours to take away.
- In the panel the bubble looks as in the terminal, so it is drawn as a picture too, words and all. Its room is always kept: nothing may move when a bubble or the lamp shows.
- The panel takes no click on a picture, so strips of blank links lie over the pet's whole track (petting) and over the bubble (closing). There is no button for petting.

## Proposed, not confirmed by the owner

- Rarity 1 to 5 stars: 55 / 27 / 12 / 5 / 1 %, five stars at the latest on roll 60. Duplicates give XP.
- XP grows a pet, points buy eggs. Earned by turns over 30 s, passing tests and fixed errors, capped per hour; never by the number of prompts.

## Next

1. Measure own words for real: tokens and cost a remark and a day, from the tally (`/sidelings stats`), and the estimate in `costs.ts` set by it.
2. Buttons beside the pet in the terminal, if commands are not enough.
3. XP and levels, safe with several sessions writing at once (`ifVersion`).
4. Eggs and rolling, once there are five creatures, one per rarity.
5. Messages from other sessions.
6. README with a recording, licence, publishing.
