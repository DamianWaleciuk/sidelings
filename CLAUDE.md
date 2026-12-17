# Sidelings

A Claude Code mod: little pets drawn in braille dots that sit beside the prompt and react to the work.
For other people to install, so keep the code small, typed and tested. Talk to the owner in Polish; code and comments are in English.

## Commands

- `npm run new -- <id>`: adds `src/creatures/catalog/<id>/` from a starter drawing and rebuilds the registry. Run it with no id after deleting a creature, and take its import and its line in `OWN` out of `tests/reactions.test.ts`, which does not load otherwise.
- `npm run preview -- <id>`: writes `.preview/<id>.png` (every pose), `.gif` (every animation), `-burst.png` and `-burst.gif` (its burst, step by step and playing) and `-food.png` (its menu), and lists colour clashes. Without an id it does every creature and opens a page with all of them. None of it is in git.
- `npm run media [-- <scene>]`: makes the GIFs of the README again in `media/`, with the drawing code of the mod and a Chrome or Edge of the computer. `-- <scene> --at <ms>` writes one moment of it to `.preview/`. Run it after a change to how something on them looks.
- `npm run check`: types, `claude plugin validate`, `claude plugin test`. Run it before calling anything done.
- Try it live: `claude --plugin-dir .`, then `/sidelings feed [amount] | punish [amount] | stats | pets [name | hide] | settings | pet | sleep | wake | language [name] | gender [he | she | any] | happy | special | sad | bored | eat | work | idle | petted | hurt | grave | risen`.

`npm run check` needs `.claude-plugin/types/`, which Claude Code writes the first time it loads the mod with `--plugin-dir`.

## Layout

`hooks/register.tsx` is the entry and only wires: which event of Claude Code calls what. The rest is in `src/`, split by the question a change starts from:

| To change | Go to |
| --- | --- |
| the pet or bubble in the terminal and the desktop app | `src/ui/terminal/`: `beside-prompt.tsx` and `over-pane.tsx` place them, `standing-pet.tsx` puts them together and tells whether there is room for a burst (`drawPet`), `Pet.tsx` and `Bubble.tsx` draw them, `messages.ts` is what their clicks send |
| the pet, bubble or buttons in the VS Code panel | `src/ui/panel/`: `band.tsx` lays it out, `bubble.ts` draws the bubble, `click-area.tsx` makes pictures clickable, `feed.tsx` is the menu as cards, `svg.ts` turns animations into pictures, `walk.ts` and `stroll.ts` are the stroll, and `src/pet/beat.ts` has it drawn again |
| the character card | `src/ui/panes/card.tsx` lays it out for all; `card-art.tsx` in `terminal/` and in `panel/` draws its pet and bars |
| the list of creatures to choose from | `src/ui/panes/pets.tsx`; whose they are, since when, and which one is out: `src/pet/collection.ts` |
| the menu or the settings | `src/ui/panes/`: `feed.tsx` (but `src/ui/panel/feed.tsx` in VS Code), `settings.tsx` |
| how anything looks: colours, sizes, gaps, borders, fonts, icons | `src/ui/styles/`: `theme.ts` and `bubble.ts` for all surfaces, `panes.ts`, `terminal.ts`, `panel.ts` for each; the pages of `npm run preview` have `scripts/preview-style.ts`, the README's pictures `scripts/media/style.ts` |
| what the GIFs of the README show | `scripts/media/scenes.ts` |
| how words are laid out in a bubble, or a still drawing in braille | `src/ui/bubble-layout.ts`, `src/ui/grid.tsx`: shared by the surfaces |
| what `/sidelings` answers, and what buttons do | `src/command.ts` |
| what the pet does, and when | `src/pet/mood.ts`, `act.ts` for what is drawn, and `lamp.ts` for the lamp at bedtime |
| what clicks on the pet bring | `src/click-rules.ts` has all the numbers, `src/pet/clicks.ts` counts, `src/pet/clicking.ts` does what a click brings |
| what the bubble keeps clear of, and prompts that wait | `src/ui/terminal/`: `Lookout.tsx` sees it, `cuts.ts` finds the room, `queued.tsx` draws those prompts; `src/pet/queue.ts` knows them |
| whether the pet is beside the prompt or in a pane | `src/pet/place.ts` |
| what its stats, tastes and hobby do | `src/pet/nature.ts`; the values are in each creature, the list in `src/creatures/model/nature.ts` |
| what the pet says, and when | `src/pet/speech.ts`; `line.ts` for the lines there are for it, `pack.ts` for drawing one that has not been said |
| its own words, through Haiku | `src/pet/question.ts` is what is asked, `remark.ts` the call, paid from the bowl; `focus.ts` whether somebody is there |
| what it notices about the work | `src/pet/awareness/`: plain rules on prompts, commands, error streaks and files; no `$`, nothing stored |
| its own 30 lines, in every language | `src/creatures/catalog/<id>/lines.ts`; how many for what: `src/creatures/model/lines.ts`; which are said: `src/pet/line.ts` and `pack.ts` |
| who it is in words, in every language: name, character, hobby, dishes | `src/creatures/catalog/<id>/about.ts` |
| how it talks in English, jokes about the work included | `src/creatures/catalog/<id>/personality.ts`; occasions are required, topics may be left out: `src/creatures/model/personality.ts` |
| the form of its speech, for the model | `manner` in `src/creatures/catalog/<id>/index.ts` |
| any other word: menus, buttons, names of stats, answers to commands | `src/words/<language>.ts`, the same in all seven |
| the languages there are | `src/language.ts`; how wide their letters are and where lines break: `src/text-width.ts` |
| the one big scene of a creature, such as breathing fire | `src/creatures/catalog/<id>/special.ts`; how it is put together: `src/creatures/model/scene.ts` |
| what a creature shows when clicked: its burst, beaten pose, grave and rising | `src/creatures/catalog/<id>/reactions.ts`; how that moves: `src/creatures/model/reactions.ts`, `burst.ts` for what flies, `burst-scene.ts` for the pet in front of it |
| what is played for a mood, whether once, and its picture for reduced motion | `src/creatures/model/play.ts`, for all surfaces |
| how a creature looks and moves | `src/creatures/`, which has a `CLAUDE.md` of its own: what every creature must have, and how to draw one |
| portions, the bowl, prices | `src/food/`: `foods.ts` (the dishes themselves are in `src/creatures/catalog/<id>/menu.ts`), `bowl.ts` (shared by all sessions, in `$.store`), `costs.ts` (the prices of Haiku) |
| what is remembered between sessions | `src/settings.ts` |
| what is kept in `$.state` | `types/index.d.ts` |

Tests are in `tests/`, a file per area: `special` for the big scenes, `panel` for VS Code, `speech`, `mood` and `bed` for the terminal, `bubbles` for one at a time, `speaker` for what is said as another creature is chosen, `clicks` for counting them, `clicking` for what they bring, `reactions` for the drawings of that, `burst` for how they play on each surface, `nature` for the stats, `card` for the card, `remark` for its own words, `creatures` for the rules of every creature and its lines, `pets` for the list, `place` for the floor and the agent rows, `food` for the bowl and the menu, `pack` for drawing lines, `awareness` for the topics, `settings` for the settings, `version` for the version. A test has 5 s, also on a busy computer, so what goes through all creatures is a test for each or for a few of them.

Rules:

- Imports go one way: `hooks` > `command` > `ui` > `pet` > `food`, `settings` > `words` > `creatures` > `language`, `text-width`, `click-rules`. The surfaces in `ui/` never import from each other.
- Drawing is in `ui/` and takes what it shows and what its buttons do as arguments: no `$` there.
- No looks in the drawing code: a colour, size, gap or sign has a name in `src/ui/styles/`, and fixed layout props come from there as one object (`{...bandStyles.band}`). Only what is worked out while drawing is set in place. The styles of one surface never import those of the other.
- Something new is drawn with the styles there are: read `src/ui/styles/` first and take its colours, looks, gaps and layouts as they are. Where none fits, say so and ask the owner before adding one; never add a near copy of one, such as another grey or a slightly different gap. A layout that two places share gets one name, not two.
- Logic that needs no `$` goes in a file of its own, with a test. Only code that must touches `$`.
- Functions that take `$` must be top-level declarations, and each `$.state` value is declared and read in the file that owns it: `validate` refuses the rest.
- `Pet.tsx` and `Bubble.tsx` run on the drawing surface, so no hook runs per frame. Clicks come back as `ui.message`.

## Versions and commits

- The version in `plugin.json` comes from git: the latest `vX.Y.Z` tag plus one patch per commit since. Never edit it by hand. People who installed the mod get an update only when it changes.
- A pre-commit hook writes it. `npm install` turns the hook on.
- New release: `git tag vX.Y.0`, then push the tag too (`git push origin main vX.Y.0`). The next commit carries `X.Y.1`.
- Commits follow Conventional Commits with a subject of at most 50 characters, and carry no AI attribution or session links.

## Decided

- Everything is local (`$.store`). No Supabase until there is syncing, trading or a ranking; keep storage behind its own module.
- One language for all, chosen in the settings and English unless changed: the seven of Wolfit (English, Polish, German, Spanish, French, Japanese, Brazilian Portuguese). The pet speaks it, through Haiku and in its own 30 lines, and menus, buttons, stats and answers are written in it. Commands themselves stay English. The lines in `personality.ts`, jokes about topics included, are in English only and left out in any other language, so that the two never mix. Prompts are read in English and Polish (`src/pet/awareness/prompt.ts`).
- Every creature has a personality of its own, which nobody can change.
- Stats come from a pool, larger with every star (240 to 360 points), so that nobody has everything, plus a bonus of 40 in the one or two stats that are its character. Five stars have a weak side too.
- Creatures from memes take the motif only: the name and the drawing are our own, as the mod is for others and some memes have owners.
- Only the beaver swears, in Polish in every language, as that is its meme: from delight, in 3 or 4 of its 30 lines, and never at the person.
- The name of a creature is shown with a capital letter, in every language: `petName` in `src/words/`. In `about.ts` it stays as in a sentence, for the model.
- Creatures differ in size, and larger means wider, not higher: a higher one would be under its bubble.
- Lines come from written pools of the creature. A fed pet comments on the work in its own words instead, through Haiku (`$.model.complete`, on the account of the session); the pools stay as the fallback and for greetings and petting. Chosen over a model of our own: about 2,200 tokens a remark, measured over 470 of them (1,460 in and 720 out), which is $0.0005, so 30 to 60 cents a month at 20 to 40 remarks a day.
- Feeding is the only switch and the only budget: the person puts tokens in the bowl, the pet spends them on remarks, and the emptier the bowl the rarer they are (1, 3, then 10 minutes). Nothing is bought: say so wherever tokens are given. Hungry, it asks no model: every other line is one of its six about the empty bowl, with how to feed it, and those between are its written ones, a greeting first. Unasked that is at most every ten minutes. No falling ill, and no XP for being fed.
- `punish` takes tokens back. `sleep` puts the pet to bed until woken, in every session: no remarks, nothing spent.
- No hook waits for a remark. Only the start of the prompt, short notes of events with file names and, at the end of a turn, the start of Claude's answer without its blocks of code are sent: never commands, output or file contents.
- Its own words are not only about prompts: after a remark about one, the next prompt is let go, so that what comes of it, an error or Claude's answer, gets the next. How far it believes that answer comes from its `roastMaster` (`trustOf` in `src/pet/nature.ts`): the cat is sure that it is AI slop.
- The bubble is in a plain round frame of the pet's outline colour, drawn in characters, so its arrow is one unbroken line with the border. It sits above the pet, flush with the right edge, with the arrow at its foot; where not all of the text fits there and more of it does on the left of the pet, it is there, with the arrow on its right.
- The model writes three lines and picks one, as its first idea is the flattest (`readReply` in `question.ts`). To try a change of the prompt, ask the real Haiku for the same moments before and after it, with thinking off as in the mod.
- The model is shown five of the pet's own lines in its language, each with what it was said to, so that it learns to react, and is given one way to be funny at a time (`ANGLES` in `question.ts`) and, four times out of five, one of its tastes: hobby, favourite dish, what it likes or dislikes (`tasteOf` in `nature.ts`). What its character or several of its lines name, such as a litter box, comes back in every remark, so they name no thing twice. Without them it sighs about the prompt in the same way every time. It is told to use the taste only where it fits.
- Where the model gives no answer, jokes about the work come from rules. To add one: a topic in `src/creatures/model/personality.ts`, a rule in `src/pet/awareness/`, lines in each creature, its name in `src/words/`.
- Lines are drawn as from a shuffled pack, one for each creature, language and occasion or topic: every line comes once before any comes again, and none twice in a row, over sessions too (`said/<id>` in the store, by a short key of the line).
- The same topic is joked about at most once in ten minutes. Never claim tests passed: a piped command exits cleanly even when they failed.
- A bubble must never be in the way: a click on it closes it, a written line closes itself after 8 s, and unasked a full pet speaks at most once a minute. After its own words, from when they are closed, it says nothing unasked for 5 minutes, up to three times as long for one of few words: a remark at every prompt is too many. A greeting or a written line does not hold back its own words: with little in the bowl that would be for minutes after every start.
- One bubble at a time: nothing takes the place of an open one, asked for or not. A written line is not said then, nor counted as said. Its own words, which are paid for, wait until the bubble has closed and a breath has passed, and so they do while a burst of confetti plays; after 30 s, or as the pet goes to bed, into its grave or out of sight, they are let go. The one place that decides is `open` in `src/pet/speech.ts`. The model is asked while a written line is open, as the moment would be lost otherwise and that line is gone after 8 s.
- Besides a click and time, what is done to the pet closes a bubble, one that stays too: being hurt, the grave, bed, hiding it and choosing another creature. Nothing at all opens while it is hurt, in its grave or rising from it: what is drawn decides (`isSpeechless` in `src/pet/act.ts`), as a reload of the code forgets the rest. During the confetti, where a bubble is easily missed, only what the person asked for opens: the line drawn for a click, the greeting of a creature just chosen.
- What the pet says in its own words stays until clicked, so that it can be read. Until then no new remark is paid for.
- The end of a turn is not a success: `done` lines say it is over, never that it worked.
- The person chooses in the settings how the pet speaks to them: as he, she or with no gender, which is the default. A written line may hold the three forms, `{Wróciłeś|Wróciłaś|Jesteś}` (`speakTo` in `src/language.ts`); outside of them it assumes none. The model is told the same choice.
- A pet may tease the person, and one with a high `roastMaster` does: their haste, habits, hours and plans, never cruelly. From 80 % it is a real roast, without mercy, looks and skills included; only origin, faith, gender, weight, health and the like stay out. A person who does nothing hears a written line, or about one time in three (`OWN_WORDS_ONE_IN` in `nature.ts`) its own words, for which nothing of the work is sent: at most one such remark for a stretch of idling, in each session, and only while the window is known to have the focus (`src/pet/focus.ts`), looked at again right before the call, so that nobody pays while away. Terminals that do not report it, the desktop app and VS Code get the written line. Thought of as the focus was lost, it waits up to 30 s for it. It is dropped where the person does something before it is said.
- Clicking the pet is play, and it answers with its body: joy with a burst, and at a click drawn by chance a bubble in place of the burst. Too many fast clicks in a row hurt it, and more of them bring its grave. Left alone for a while it rises by itself, says one of its two `risen` lines once it is all out, before anything else can be said, and all counts begin again; a click on the grave only makes that wait begin again. The numbers are in `src/click-rules.ts`. Only joy counts towards a bubble; one drawn while another is open comes at the next joy after that is closed. In bed a click only wakes the pet. `/sidelings pet` is a click too. It costs no tokens and is the same on all surfaces.
- In its grave, until it has risen, the pet pays for nothing and reacts to no work. Bed, hiding it and choosing another creature end the grave; one chosen in another session neither rises from it nor tells of it.
- A burst is an explosion of confetti and one scene with the pet: what falls goes on behind it, down to the ground. It needs three free rows over the pet and no open bubble; without them, and on the character card, there is joy alone. In the terminal and the desktop app the drawing of the pet is three rows higher while a burst plays, so meanwhile those rows take the clicks meant for what is under them, and do nothing with them.
- With nothing happening the pet idles, is bored after a minute and naps two minutes later, but never while a turn goes on, however long. In the terminal and the desktop app it is also bored while the window has no focus, and glad when the person is back after 30 s or more. VS Code does not tell its panel about the focus, so there only time counts.
- Every creature has one big scene of 3 to 5 seconds (`special`), drawn within its own frame, so that no bubble or layout makes room for it. It comes once in a round of idling and of work, once in a trip in VS Code, at the end of a turn of a minute or more the pet does not dislike, and for `/sidelings special`. It costs no tokens.
- The README shows only a few creatures and tells neither the others nor how many there are: they are to be discovered.
- Creatures will be collected: they hatch from eggs, and the more stars (`rarity`, 1 to 5), the smaller the chance. The stars are there, hatching is not yet: until then `meetAll` gives everybody every creature in the catalog as the session starts, with the day it was met.
- The person chooses which of their creatures is out, or nobody: hidden, nothing is drawn, said or spent in any session. In VS Code the band goes too, so `/sidelings pets` is the way back.
- In a full window only the tiles of that list scroll, so that its title and the buttons to hide the pet and to close stay in sight; elsewhere the host scrolls all of it. The keys 1 to 9 choose the first nine, a click or `/sidelings pets <name>` any.
- Which creature is out can change at any time: ask `currentPet($)`, never take one from the catalog.
- Only the creature that is out is built: its frames are drawn when first asked for, and those of one creature are kept (`framesOf` in `src/creatures/model/recipe.ts`). `Pet.tsx` loads the whole catalog and has 1000 ms for it, which drawing all of them would take on a busy computer. So show the others by `still`, and never spread a creature: that draws its frames too.
- A cell taller than the prompt is cut, so the pet floats up from a one-row cell.
- In the terminal the pet stands on a floor, one line with the lower line of the prompt, and what is in the bowl is under it, short (`3.2k`). The line is as many rows up as the footer has: one, those of the person's own status line, and those of the list of agents Claude Code draws while any is pending, running or waiting (one for each of these, a blank row and `main`; finished ones are not drawn: `src/pet/agent-rows.ts`), which the mod only looks at (`footerRows` in `src/pet/place.ts`). The pet's floor is always level with the prompt's lower line, and the bubble rises with it.
- In the terminal the pet keeps one free column from the edge of the window and five from the prompt's upper line (`PET_MARGIN`), none where the window is too narrow for them. The floor goes on to the edge, and bubbles use these columns: they need them for their words.
- No text of a bubble is ever cut, with `…` or without, and the bubble always has its arrow and stays off the pet. Its size follows the text: the lines are of 36 columns, longer where the rows are too few and the host gives more columns, and what fits nowhere at once turns its pages by itself, round and round (`pageBubble`). The terminal gives no more than 40, however wide it is, and cuts what is drawn further to the left (measured in 2.1.351); the band above the prompt is as wide as the window, but cuts the head of the pet, moves the conversation and has 2 rows in a low window, so it is no way out.
- The bubble beside the pet, in a low window, is anchored above all that is stacked on the prompt, such as the notice of an update, which would cut it.
- Some lines the terminal draws over all that floats, and no mod can be over them: prompts that wait in the queue, at full width, the moving line of a turn and its tip, warnings, cells of other mods. Prompts that wait are therefore drawn by us, ending left of the 40 columns of the bubble (`queued.tsx`; one is told from a sent one by having no row in the conversation, `src/pet/queue.ts`). The rest an empty drawing over the whole room, `Lookout.tsx`, sees in `surface.beneath`, and the bubble goes where nothing cuts it (`cuts.ts`). The pet cannot move, so a moving line or a tip as long as the window still covers a row of it.
- The pet and its bubble are always on top. The terminal cuts what floats at the edge of a pane above the prompt, so there our pane draws the pet itself, in its corner, and the one beside the prompt is gone until the pane closes.
- The terminal gives what floats 8 rows above the prompt and 40 columns, fewer rows in a low window (6 of 18, 4 of 12). What is stacked on the prompt, such as the notice of an update, is taken off `floatRows`, so the rows there are come from the height of the window (`reachOf` in `beside-prompt.tsx`). On the floor the bubble is anchored above the prompt and all that is stacked on it (`anchor: 'above'`), so the footer does not move it: it never reaches over `floatRows`, or the host cuts its top. Its arrow is always in one place, whatever the lines: the row of the top of the pet that shows, under the row kept empty for a hop, or lower where three lines would not fit over that in a full room (the rabbit); the bubble grows upwards from it, so its distance from the pet is always the same. Its frame covers none of what shows of the pet, or one row (the rabbit); the arrow, two characters in a row of its own with blanks beside them, one row more, and never the eyes. It never comes lower than that: where the rows are too few it goes beside the pet or turns pages. Beside the pet it has lines of 25, or down to 21 beside a wider one, as many as the rows allow. In the desktop app and in a pane it grows upwards too; where the room is small it comes down over the row kept for a hop, then goes beside the pet.
- `/sidelings stats` opens a character card over the whole window (`placement: 'full'`): the name and stars on top, the pet beside its tastes, as large as fits, then its character and its stats with their bars, both as wide as the card, which in the terminal is only as wide as its tastes ask for (62 to 70 columns); on a narrow one the tastes go under the pet. Where no card can be placed it answers in words. What was eaten is in the settings. The panel ignores the `size` of a text, so there the tastes and the stats are pictures, with small letters so that the card stays low, and the pet is as high as the tastes.
- In the terminal the card draws its stars and a larger pet in solid blocks (`paintSolid`), without the gaps that fonts leave between lines of braille. So the pet is 2 or 4 times as large, never 3.
- The VS Code panel has nothing beside the prompt and runs no `Client`, so there the pet sits in the band above it (`AbovePrompt`), as pictures (SVG) that play by themselves. It strolls, and stops where it is while it speaks. The buttons for feeding and sleep are in a row at the top, those for the stats and the list of pets under them, the tokens in the bowl at the foot, and a cog for the settings in the top right corner, no higher than the buttons: the editor cuts what rises to its own caption; in the terminal the commands do that. The editor frames every band and names its plugin; that is not ours to take away.
- The editor plays a picture from its start again whenever it likes (out of sight, another size or theme), so nothing may be told from a long one. A strolling pet is drawn again every 3 s from where it is.
- In the panel the bubble looks as in the terminal, so it is drawn as a picture too, words and all. Its room is always kept: nothing may move when a bubble, the lamp or a burst shows.
- The panel takes no click on a picture, so strips of blank links lie over the pet's whole track (petting) and over the bubble (closing). There is no button for petting.

## Proposed, not confirmed by the owner

- The chances of the stars: 55 / 27 / 12 / 5 / 1 %, five stars at the latest on roll 60. Duplicates give XP.
- XP grows a pet, points buy eggs. Earned by turns over 30 s, passing tests and fixed errors, capped per hour; never by the number of prompts.

## Next

1. Buttons beside the pet in the terminal, if commands are not enough.
2. XP and levels, safe with several sessions writing at once (`ifVersion`).
3. Eggs and rolling.
4. Messages from other sessions.
5. Licence, publishing.
