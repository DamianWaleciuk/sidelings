---
paths:
  - "src/exp-rules.ts"
  - "src/pet/growth/**"
  - "src/pet/hatching.ts"
  - "src/creatures/model/egg.ts"
  - "src/creatures/model/hatch-timeline.ts"
  - "src/ui/hatch/**"
  - "src/ui/panel/hatch.ts"
  - "src/ui/panel/egg.tsx"
  - "src/ui/panes/egg.tsx"
  - "src/ui/terminal/Hatch.tsx"
  - "src/ui/terminal/egg.tsx"
  - "src/ui/terminal/hatching.tsx"
  - "tests/growth*"
  - "tests/level-up*"
  - "tests/egg*"
  - "tests/hatch*"
---

# EXP, levels and eggs

| To change | Go to |
| --- | --- |
| how much EXP there is for what, and for a level | `src/exp-rules.ts` |
| the sums: levels, eggs, reading what was saved | `src/pet/growth/level.ts`, pure |
| the chances of the stars, and who is in an egg | `src/pet/growth/draw.ts`, pure |
| what is stored, and who has no pet yet | `src/pet/growth/growth.ts`: one entry, `growth` |
| what a click on the large egg does, and leaving it half way | `src/pet/hatching.ts` |
| when what happens as an egg opens | `src/creatures/model/hatch-timeline.ts` |
| how it moves | `src/ui/hatch/motion.ts`, the numbers for all surfaces; `scene.ts` draws the frames of the terminal (`Hatch.tsx` plays them), `src/ui/panel/hatch.ts` the pictures of VS Code and the desktop app |
| how the egg looks | `src/creatures/model/egg.ts`; its colours and those of the stars are in `src/ui/styles/theme.ts` |

Owner's decisions of 2026-12-17:

- EXP is for time together, not for spending: a minute of a turn of the main loop with the pet out, a remark it paid for from the bowl, a joyful click at most once in five minutes. Nothing for being fed, for the number of prompts or while hidden. None of it ever costs a token.
- Every level is one egg, and every egg one new creature: no duplicates, no shop, no levels of single pets. First the stars are drawn, among those with creatures left, then the creature.
- Everybody starts with two eggs (`FIRST_EGGS`), so at level 2, also after starting over. The second egg somebody opens has better chances of two and three stars (`SECOND_EGG_CHANCES`), at the cost of one star only; every other egg has the usual ones. Which egg is the second is not stored: it is the one opened with one pet. Who had a pet before this gets no egg for it. Owner's decision of 2026-12-18.
- How many creatures there are is told only in the README (owner's decision of 2026-12-18), nowhere in the mod. The highest level is MAX; its bar fills once more and waits for a new creature in the catalog.
- Who had pets before there were eggs keeps them all, at a level for each.
- Eggs are only in `/sidelings pets`, before all the pets, so that nobody has to scroll for them, each with a button to open it. None beside the prompt or in a band: the terminal takes no button there, and a pane opened by a click on a drawing is not placed in a window below 144 columns.
- The bubble of a new level only informs, in every session, as each reads the store whenever it draws, a new one from its start. Another session's change shows at its next drawing: nothing polls, as the owner chose (the store tells nobody of a change, and a message of a peer would go to the model). A click closes it and opens nothing; opening an egg, in any session, closes it too, everywhere; opening the list does not. Owner's decision of 2026-12-17.
- Nothing skips the opening, as the owner missed who came out: while it plays there are no buttons, and a click on the egg changes nothing. It ends by the timer of the hooks module, or where that was lost with a reload of the code, as the drawing of the terminal tells that it has played, or at a click after its time in VS Code. Closing the screen leaves the same creature in the egg. Owner's decision of 2026-12-17.
- Nothing before the last shadow blinks may tell how rare the creature is: the light is cream for all. The shadows are of the whole catalog, so a new creature is among them at once. In a small window the floor is low enough for the tallest of them, Wolfit, to stand whole (`floorOf` in `src/ui/hatch/scene.ts`).
- The rays go over the whole screen, thinner towards the middle, and only the shape of the egg or the pet covers them, never a rectangle.

And what follows from them:

- The number of eggs is never stored: it is the level less the pets owned. So no session can lose or double one. The level is read as never under the number of pets, which an older session or a start over cut short could leave.
- Who is in the egg is drawn and written (`unseen`) at the click, before the animation, and becomes the person's when seen. An animation left half way begins anew, with the same creature; two sessions at one egg get the same.
- Somebody with no pet has nobody beside the prompt; a short message at the start of a session says where the egg is. What needs a pet answers the same. `currentPet` still answers somebody then: ask `isAway` first.
- Only the click that began the animation sets its end: a double click must not cancel it for good.
- Starting over tells where the egg is, as the first start does. It writes the level first and takes the pets after it: the other way round a failure between the two would leave an egg for every level.
- VS Code plays a picture from its start whenever it likes, so the end is a picture of its own with no opening in it. A picture may have 131,072 characters at most; the opening grows by some 700 with each creature. It has a dark background, as the egg would not be seen on a light theme.
- With reduced motion the end is shown at once.
- Who came out has a button for its card (`stats`), beside `choose` and `close`. The card is of that creature (`src/pet/on-card.ts`, of this session), and has `choose` in place of `feed` where it is not the one out. Owner's decision of 2026-12-18.
