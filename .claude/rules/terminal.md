---
paths:
  - "src/ui/terminal/**"
  - "src/pet/place.ts"
  - "src/pet/agent-rows.ts"
  - "src/pet/queue.ts"
  - "tests/place*"
  - "tests/speech*"
---

# The terminal and the desktop app

| To change | Go to |
| --- | --- |
| the pet or bubble in the terminal and the desktop app | `src/ui/terminal/`: `beside-prompt.tsx` and `over-pane.tsx` place them, `standing-pet.tsx` puts them together and tells whether there is room for a burst (`drawPet`), `Pet.tsx` and `Bubble.tsx` draw them, `messages.ts` is what their clicks send |
| what the bubble keeps clear of, and prompts that wait | `src/ui/terminal/`: `Lookout.tsx` sees it, `cuts.ts` finds the room, `queued.tsx` draws those prompts; `src/pet/queue.ts` knows them |
| the rows of a burst over what the terminal gives | `src/ui/terminal/`: `over-reach.tsx` places them, `Sky.tsx` plays them |
| whether the pet is beside the prompt or in a pane | `src/pet/place.ts` |

- `Pet.tsx` and `Bubble.tsx` run on the drawing surface, so no hook runs per frame. Clicks come back as `ui.message`.
- The terminal gives a click on a plain blank, or on text in no `Client`, to what is under it, and the third in a row marks that whole line (measured in 2.1.351). So blanks of a drawing are hard spaces (`HARD_SPACE`), and from the prompt's upper line down the cell of the pet is all `Shield.tsx`, the floor and the bowl included: it takes clicks and does nothing with them. Above that line only the pet itself takes them, as the conversation is beside it.
- A cell taller than the prompt is cut, so the pet floats up from a one-row cell.
- In the terminal the pet stands on a floor, one line with the lower line of the prompt, and what is in the bowl is under it, short (`3.2k`). The line is as many rows up as the footer has: one, those of the person's own status line, and those of the list of agents Claude Code draws while any is pending, running or waiting (one for each of these, a blank row and `main`; finished ones are not drawn: `src/pet/agent-rows.ts`), which the mod only looks at (`footerRows` in `src/pet/place.ts`). The pet's floor is always level with the prompt's lower line, and the bubble rises with it.
- In the terminal the pet keeps one free column from the edge of the window and five from the prompt's upper line (`PET_MARGIN`), none where the window is too narrow for them. The floor goes on to the edge, and bubbles use these columns: they need them for their words.
- The bubble beside the pet, in a low window, is anchored above all that is stacked on the prompt, such as the notice of an update, which would cut it.
- Some lines the terminal draws over all that floats, and no mod can be over them: prompts that wait in the queue, at full width, the moving line of a turn and its tip, warnings, cells of other mods. Prompts that wait are therefore drawn by us, ending left of the 40 columns of the bubble (`queued.tsx`; one is told from a sent one by having no row in the conversation, `src/pet/queue.ts`). The rest an empty drawing over the whole room, `Lookout.tsx`, sees in `surface.beneath`, and the bubble goes where nothing cuts it (`cuts.ts`). The pet cannot move, so a moving line or a tip as long as the window still covers a row of it.
- The terminal gives what floats 8 rows above the prompt and 40 columns, fewer rows in a low window (6 of 18, 4 of 12). What is stacked on the prompt, such as the notice of an update, is taken off `floatRows`, so the rows there are come from the height of the window (`reachOf` in `beside-prompt.tsx`). On the floor the bubble is anchored above the prompt and all that is stacked on it (`anchor: 'above'`), so the footer does not move it: it never reaches over `floatRows`, or the host cuts its top. Its arrow is always in one place, whatever the lines: the row of the top of the pet that shows, under the row kept empty for a hop, or lower where three lines would not fit over that in a full room (the rabbit), but never lower than the row right over the eyes; a pet so tall that this row is on it (Wolfit) has over its head only one line, above all of it, and the rest beside it, or over its ears only where it fits nowhere else; the bubble grows upwards from it, so its distance from the pet is always the same. Its frame covers none of what shows of the pet, or one row (the tips of the rabbit's ears); the arrow, two characters in a row of its own with blanks beside them, one row more, and never the eyes. It never comes lower than that: where the rows are too few it goes beside the pet or turns pages. Beside the pet it has lines of 25, or down to 21 beside a wider one, as many as the rows allow. In the desktop app and in a pane it grows upwards too; where the room is small it comes down over the row kept for a hop, then goes beside the pet.
- Over those rows only the `Underlay` can be drawn on, a layer of the whole window, in fullscreen alone. It shows only in cells the interface leaves blank and takes no click. So the top of a burst is there (seen in 2.1.352 in a window of 19 rows), and no bubble: the conversation would show through its words, nothing tells where it is blank, and no click would close it.
- The survey of Claude Code (`How is Claude doing this session?`) draws its rows right across the pet. The band above the prompt tells of it (`hasSurvey`), and until it is gone there is no pet beside the prompt: too few rows are left over it for a whole one.
- In a window of 12 rows Wolfit loses its ear row, one more than the rabbit does; its eyes stay visible.
