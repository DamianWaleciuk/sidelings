# Sidelings

A mod for Claude Code: a little pet drawn in braille dots that keeps you company while you work.
It sits beside the prompt in the terminal and the desktop app, and strolls above it in the VS Code panel.

It works while Claude works, is sad about errors, gets bored when nothing happens and naps after a while.
Feed it, and it comments on your work in its own words.
There are 23 creatures, from a rubber duck that only asks questions to a small, vain dragon, and all of them are yours to choose from.
Every creature has its own stats, tastes, hobby and food, and they show in what it says and does.

## Try it

```
claude --plugin-dir .
```

| Command | What it does |
| --- | --- |
| `/sidelings feed [amount]` | puts tokens in the bowl, such as `50k`; without an amount it opens the menu |
| `/sidelings punish [amount]` | takes tokens back |
| `/sidelings stats` | the character card of your pet, over the whole window: its picture, stats and tastes |
| `/sidelings pets` | your creatures, to choose which one keeps you company, or nobody; also `pets <name>` and `pets hide` |
| `/sidelings settings` | the language, what is in the bowl and what was used |
| `/sidelings language [name]` | the language of the pet and its menus: English, Polish, German, Spanish, French, Japanese or Portuguese |
| `/sidelings pet` | pets it; a click on the pet does the same |
| `/sidelings sleep`, `wake` | no remarks and no tokens used until you wake it |
| `/sidelings happy`, `sad`, `bored`, `eat`, `work`, `idle` | plays an animation |

**Tokens:** nothing is bought. The bowl is how much of your own Claude account the pet may use for its remarks, on Haiku.
An empty bowl means it uses none.

**Privacy:** for a remark it sends the model the start of your prompt, short notes of what happened, with file names, and the start of Claude's answer without its blocks of code.
Never the commands that ran, their output or your files themselves. Everything it remembers stays on your computer.

## See the creatures

```
npm install
npm run preview
```

This draws every creature and opens a page with a GIF of each, showing all it can do.
The files are in `.preview/`, which is not in git, so run it again after a fresh clone or a change to a drawing.

## Add a creature

1. `npm run new -- red-panda` makes `src/creatures/catalog/red-panda/index.ts` from a starter drawing, with `menu.ts`, `about.ts`, `lines.ts` and `personality.ts` beside it.
2. Draw the left half of it there, from which all frames are built, and say in `manner` how it speaks. Its own four foods go in `menu.ts` and its words in the other three. What every creature must have is in [src/creatures/CLAUDE.md](src/creatures/CLAUDE.md).
3. `npm run preview -- red-panda` draws only this one: `.preview/red-panda.png` has every pose, `.preview/red-panda.gif` every animation, `.preview/red-panda-food.png` its food.
4. `npm run check` tells whether it keeps the rules.

To remove one, delete its folder and run `npm run new` without a name.

## Develop

`npm run check` runs the types, the validation and the tests. It needs `.claude-plugin/types/`, which Claude Code writes the first time it loads the mod with `--plugin-dir`.

The layout of the code, the rules and the decisions are in [CLAUDE.md](CLAUDE.md).
