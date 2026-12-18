---
paths:
  - "tests/**"
---

# Tests

Tests are in `tests/`, a file per area: `special` for the big scenes, `panel` for VS Code, `speech`, `mood` and `bed` for the terminal, `bubbles` for one at a time, `speaker` for what is said as another creature is chosen, `clicks` for counting them, `clicking` for what they bring, `reactions` for the drawings of that, `burst` for how they play on each surface, `revival` for a pet the desktop app gave up on, `nature` for the stats, `card` for the card, `profile` for the profile, `remark` for its own words, `creatures` for the rules of every creature and its lines, `pets` for the list, `growth` for EXP, levels and the drawing of creatures, `level-up` for what brings EXP and the bubble of a new level, `egg` for the egg and somebody with no pet, `hatching` for opening one, `hatch-scene` and `hatch-panel` for how that looks, `place` for the floor and the agent rows, `food` for the bowl and the menu, `pack` for drawing lines, `awareness` for the topics, `settings` for the settings and the clearing of the profile in them, `text-width` for breaking lines, `version` for the version. Every test takes `test` from `tests/kit.ts`, never from the kit of Claude Code: each loads the whole mod again, and with all files at once that alone takes longer than the 5 s there. What goes through all creatures is still a test for each or for a few of them.
