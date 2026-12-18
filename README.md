<div align="center">

# Sidelings

**A small pet that lives beside your Claude Code prompt, watches you work and has opinions about it.**

![Mod for Claude Code](https://img.shields.io/badge/mod_for-Claude_Code-d97757)
![Terminal, desktop app and VS Code](https://img.shields.io/badge/runs_in-terminal_·_desktop_·_VS_Code-5b8def)
![7 languages](https://img.shields.io/badge/speaks-7_languages-7fc98b)
![Everything stays on your computer](https://img.shields.io/badge/storage-local_only-8e8e99)

<img src="media/terminal.gif" width="850" alt="A wolf coach in a blue hoodie beside the terminal prompt: it greets, works along, takes failing tests on the chest, cheers a commit and charges up its power when the work is done">

[Features](#features) · [Install](#install) · [How it works](#how-it-works) · [Feeding](#feeding) · [Eggs](#eggs-and-levels) · [Creatures](#creatures) · [Commands](#commands) · [Privacy](#tokens-and-privacy)

</div>

## Features

- **Reacts to your work.** It works while Claude works, is sad about errors, gets bored when nothing happens and naps after a while.
- **Comments in its own words.** It notices your prompts, failing tests, commits, late nights and the file you have edited for the fifth time.
- **Has a character.** Every creature has its own stats, tastes, hobby, food and way of speaking. Some adore you, some roast you.
- **Puts on a show.** Each has one big scene of its own, such as charging up its power, for when a long turn is over.
- **Answers every click.** Pet it and confetti flies. Overdo it and it ends up in a grave, but never for long.
- **Hatches from eggs.** You begin with one, and every level brings another. Who is in it is a surprise, from one star to five.
- **Lives where you do.** Beside the prompt in the terminal and the desktop app, strolling above it in VS Code.
- **Speaks seven languages.** English, Polish, German, Spanish, French, Japanese and Brazilian Portuguese.
- **Spends only what you give it.** The bowl is its whole budget. When it is empty, it uses no tokens at all.

## Install

Sidelings is not in a marketplace yet, so get the code and point Claude Code at it:

```
git clone https://github.com/DamianWaleciuk/sidelings.git
claude --plugin-dir ./sidelings
```

To have it in every session, VS Code included, put the folder in `~/.claude/settings.json` instead:

```json
{
  "env": {
    "CLAUDE_CODE_PLUGIN_DIRS": "/path/to/sidelings"
  }
}
```

Then say hello:

```
/sidelings pets       open your first egg
/sidelings feed 50k   let it speak its own mind
```

## How it works

There is nothing to set up and nothing to look after. You work as always, and the pet follows along:

| When | The pet |
| --- | --- |
| you send a prompt | may comment on what you are up to |
| Claude works | works too |
| a command fails | is sad, or panics, or enjoys it: that depends on who it is |
| a turn ends | is glad, and after a minute or more of work plays its big scene |
| nothing happens | idles, is bored after a minute, when it may nudge you, in its own words at most once until you are back at it and only with the window in focus, and naps two minutes later |
| you click it | is glad, in a burst of confetti of its own, and now and then says something |
| you click it far too fast | gets hurt, then lies in a grave of its own, from which it rises by itself |

<div align="center">
<img src="media/clicks.gif" width="850" alt="A mouse pointer clicking a grumpy cat beside the terminal prompt: it is glad and little fish fly, too many fast clicks hurt it, it lies in a cardboard box with a cross, and then it climbs out and complains">
</div>

It stays out of the way: there is one bubble at a time, a click closes it, a written line closes by itself, and no hook ever waits for the pet to think.

### In VS Code

The panel has no room beside the prompt, so there the pet strolls above it, with buttons for everything you would otherwise type.

<div align="center">
<img src="media/panel.gif" width="640" alt="A goose strolling above the prompt of the VS Code panel, stopping to comment on a failed test">
</div>

## Feeding

Out of the box a pet says lines written for it. Feed it, and it comments on your work **in its own words**, through Haiku on your own Claude account.

<div align="center">
<img src="media/feed.gif" width="850" alt="The menu of a beaver: twig, bark, birch and log, each with its tokens and its estimated price">
</div>

**Nothing is bought.** A dish is leave to use up to that many tokens. A remark takes about 2,200 of them, measured, so 50,000 tokens are about 22 remarks and about a cent.
The emptier the bowl, the rarer the remarks, and `/sidelings punish` takes tokens back at any time.

## Eggs and levels

Your first egg waits in `/sidelings pets`. Open it, and whoever hatches moves in beside your prompt.

After that you earn EXP together: for the time Claude works with your pet out, for its own remarks and, now and then, for petting it. 1,500 EXP are a level, and every level is an egg with somebody you do not have yet. The more stars, the rarer. A new level is told in a bubble beside the prompt, which only tells: the egg waits in `/sidelings pets`, opened when you like.

An egg opens all the way: nothing skips it, so you never miss who comes out. Then pick the newcomer with **choose**, see their character card with **show stats**, or **close**. An egg never gets lost: close the window half way, and it waits with the same creature in it.

Nothing about it costs tokens, and nothing is given for being fed. How far you are is on `/sidelings profile`, and the settings can start it all over.

## Creatures

Some are common and some are very rare. Here are a few more. The others you will have to meet yourself.

<div align="center">
<img src="media/creatures.gif" width="720" alt="A rubber duck, a beaver, a grumpy cat and a dragon, each in its big scene, above four question marks">
</div>

Each one has a character card, with what it likes, what it cannot stand and how much mercy you can expect:

<div align="center">
<img src="media/card.gif" width="480" alt="The character card of the grumpy cat: four stars, likes failing tests, dislikes being thanked, roast master 100%">
</div>

## Commands

| Command | What it does |
| --- | --- |
| `/sidelings pets` | your eggs to open, and your creatures, to choose who is out; also `pets <name>`, and `pets hide` for nobody |
| `/sidelings stats` | the character card |
| `/sidelings profile` | your own card: your level and EXP, the tokens you fed, your messages, the pet you spend most time with, your streak, what is in the bowl and what was used |
| `/sidelings feed [amount]` | puts tokens in the bowl, such as `50k`; without an amount it opens the menu |
| `/sidelings punish [amount]` | takes tokens back, all of them without an amount |
| `/sidelings pet` | pets it; a click does the same |
| `/sidelings sleep`, `wake` | no remarks and no tokens used until you wake it |
| `/sidelings special` | plays its big scene |
| `/sidelings settings` | the language, how it speaks to you, clearing your profile, and starting over with a new egg |

<details>
<summary>More commands</summary>

| Command | What it does |
| --- | --- |
| `/sidelings language [name]` | the language of the pet and its menus |
| `/sidelings gender [he \| she \| any]` | how the pet speaks to you in languages whose grammar asks for it; `any`, the default, gives no gender away |
| `/sidelings happy`, `sad`, `bored`, `eat`, `work`, `idle`, `petted`, `hurt`, `grave`, `risen` | plays an animation |

</details>

## Tokens and privacy

- **The bowl is the limit.** The pet uses only tokens you gave it, shared by all your sessions. Empty, hidden or asleep, it uses none. While you do nothing it uses them for one remark at most in each session, and only with the window in focus.
- **What is sent for a remark:** the start of your prompt, short notes of what happened, with file names, the start of Claude's answer without its blocks of code, and your local day and time.
- **What is never sent:** the commands that ran, their output and the contents of your files.
- **What is remembered** stays on your computer. There is no server and no account of ours.

## Develop

```
npm install
npm run check      # types, validation and tests
npm run preview    # draws every creature and opens a page with them: spoilers!
npm run media      # makes the pictures of this page again, with Chrome or Edge
```

`npm run check` needs `.claude-plugin/types/`, which Claude Code writes the first time it loads the mod with `--plugin-dir`.
The GIFs here are drawn by the mod's own code, in a made-up conversation that goes faster than a real one. They are not recordings of a session.

<details>
<summary>Add a creature</summary>

1. `npm run new -- red-panda` makes `src/creatures/catalog/red-panda/` from a starter drawing.
2. Draw its left half in `index.ts`, from which all frames are built, and say in `manner` how it speaks. Its four foods go in `menu.ts`, its big scene in `special.ts`, what it does when clicked in `reactions.ts` and its words in `about.ts`, `lines.ts` and `personality.ts`. What every creature must have is in [src/creatures/CLAUDE.md](src/creatures/CLAUDE.md).
3. `npm run preview -- red-panda` draws only this one: every pose, every animation and its food, in `.preview/`.
4. `npm run check` tells whether it keeps the rules.

To remove one, delete its folder, run `npm run new` without a name and take it out of `tests/reactions.test.ts`.

</details>

The layout of the code and the rules are in [CLAUDE.md](CLAUDE.md), the decisions behind it in [.claude/rules](.claude/rules).
