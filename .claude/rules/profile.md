---
paths:
  - "src/profile/**"
  - "src/stored.ts"
  - "src/day.ts"
  - "src/ui/panes/profile.tsx"
  - "tests/profile*"
---

# The profile of the person

| To change | Go to |
| --- | --- |
| what is written, and how it is read back | `src/profile/log.ts`: `use` (by day) and `together` (by pet) in `$.store`; a value that is damaged is read as nothing |
| the sums: week, month, streak, best day | `src/profile/use.ts`, pure, with `src/day.ts` for local days |
| the level and its EXP | `tellGrowth` in `src/pet/growth/growth.ts`; how they are earned: `growth.md` |
| the question before clearing | `src/profile/clearing.ts`, what is cleared then: `clear` in `src/actions/pets.ts`; its buttons are in `src/ui/panes/settings.tsx` |
| the card | `src/ui/panes/profile.tsx`, its looks in `PROFILE` of `src/ui/styles/panes.ts` |

- `/sidelings profile` is a card about the person, as `stats` is about the pet. Nothing on it goes to the model: only numbers, days and the ids of creatures are written, never a prompt, an answer or a file.
- What is counted: tokens the person puts in the bowl, less what they take back, which comes off the latest days with food, never below zero (what a full bowl would not take is not counted); messages of the person, not commands, not those of the host or of a schedule; the time of the turns of the main loop only, so that agents are not counted twice, which goes to the pet that is out and to none where it is hidden. Days are local.
- Only the tokens fed count. The tokens of Claude's own work do not, nor is anything given for being fed: the rule of `food.md` stands.
- Owner's decisions of 2026-12-17: counting starts with this feature (approach A; reading the logs of Claude Code, B, was left out: gigabytes, a format that is not ours, and a mod reading whole conversations), so the month before it is empty; the number of pets the person has is told as a bare number, without "unlocked", never how many there are. The highest level is told as MAX and not as a number, as that would tell it.
- The card fills the window in the terminal and the width of the panel in VS Code, with the pet on one side and all the numbers on the other, the table over the facts (owner, 2026-12-17: the pet between them, up to four times as large, was too much). The pet is at most twice as large as beside the prompt, in the panel as high as the facts. Where there are not the columns for both it stands over the numbers. A low window loses the pet before the words, and the empty lines before the pet. A pet that is hidden is drawn there as on `stats`.
- What is in the bowl and what the pet has eaten, today and in the last 31 active days, is a small table under the facts, with input and output as one sum. The settings have nothing of the bowl (owner, 2026-12-17): feeding is in the menu.
- The bar is the EXP towards the next level, rounded down.
- Clearing is two buttons in the settings, each asks once and clears at the second click: feeding, messages and time of work (`use`), and the time with the pets (`together`). Neither touches the bowl, the pets or the settings, so the words must not sound like emptying the bowl. A third button starts over: see `growth.md`. The question is of this session only: another button takes it over, and opening the settings anew (`openSettings`) forgets it. A store that refuses leaves the settings working.
- Several sessions write at once: `src/stored.ts` (`changeStored`, shared with `src/food/`) changes a value only if nobody did meanwhile, and tries again. A write that fails loses its own entry and nothing else: counting never stops a turn, the pet or a hook.
