<div align="center">

# Sidelings

**A small companion for Claude Code.**<br>
It lives beside your prompt, follows your work and has opinions about it.

![Mod for Claude Code](https://img.shields.io/badge/mod_for-Claude_Code-d97757)
![Terminal, desktop app and VS Code](https://img.shields.io/badge/runs_in-terminal_·_desktop_·_VS_Code-5b8def)
![41 creatures](https://img.shields.io/badge/to_hatch-41_creatures-b07cff)
![7 languages](https://img.shields.io/badge/speaks-7_languages-7fc98b)
![Everything stays on your computer](https://img.shields.io/badge/storage-local_only-8e8e99)

![A fire fox with nine tails beside the terminal prompt: it grumbles a greeting, works along, scoffs at failing tests, nearly praises a commit and gathers a ball of dark light when the work is done](media/terminal.gif)

[Install](#-install) · [Features](#-features) · [How it works](#-how-it-works) · [Feeding](#-feeding) · [Eggs and levels](#-eggs-and-levels) · [Creatures](#-creatures) · [Commands](#-commands) · [Privacy](#-tokens-and-privacy) · [Your save](#-your-save) · [Development](#-development) · [License](#-license)

</div>

Sidelings adds a pet, drawn in braille dots, to the place where you already work. There are **41 creatures** to hatch, each with a personality of its own. They react to prompts, errors, commits and breaks, stay out of the way, and use no tokens unless you give them some.

<div align="center">

### <em>“American scientists have proven that using SIDELINGS while programming<br>improved the mental health of 67% of developers.”</em>

<sub>Almost.</sub>

</div>

## 📦 Install

It needs Claude Code 2.1.287 or later, in VS Code 2.1.299. Choose one of the three ways:

### From VS Code

Search for **Sidelings** in the Extensions view, or get it from the [Visual Studio Marketplace](https://marketplace.visualstudio.com/items?itemName=NYNCORE.sidelings). It brings Claude Code along and asks to add the mod to it; then start a new Claude Code conversation. The Command Palette has **Sidelings: Update in Claude Code** and **Sidelings: Remove from Claude Code** too.

### From the marketplace

In Claude Code, type:

```
/plugin install sidelings --marketplace DamianWaleciuk/sidelings
```

<details>
<summary>From the shell, updates and removing it</summary>

```sh
claude plugin marketplace add DamianWaleciuk/sidelings
claude plugin install sidelings@sidelings

claude plugin update sidelings@sidelings       # get a new version
claude plugin uninstall sidelings@sidelings    # remove it
```

Claude Code can update it by itself: turn on auto-update for the marketplace in `/plugin`.

</details>

### Or from a clone

Get the code and point Claude Code at it:

```sh
git clone https://github.com/DamianWaleciuk/sidelings.git
claude --plugin-dir ./sidelings
```

`git pull` brings a new version.

<details>
<summary>Use the clone in every session, VS Code included</summary>

Put the folder in `~/.claude/settings.json`:

```json
{
  "env": {
    "CLAUDE_CODE_PLUGIN_DIRS": "/path/to/sidelings"
  }
}
```

</details>

### Then open your first egg

```
/sidelings pets
```

Three things to try next:

1. **Work as always.** Ask Claude to fix a failing test, and watch what your pet makes of it.
2. **Let it speak for itself.** `/sidelings feed 50k` fills the bowl, and from then on it comments on your work in its own words.
3. **Get to know it.** `/sidelings stats` shows its character, `/sidelings special` its two big scenes, one at a time.

## ✨ Features

| Feature | What it means |
| --- | --- |
| **Reacts to your work** | It works while Claude works, takes errors to heart, gets bored when nothing happens and naps after a while. |
| **Notices what happens** | Prompts, failing tests, commits, late nights, and the file you have edited for the fifth time. |
| **Has a character** | Every creature has its own stats, tastes, hobby, food, way of speaking and two big scenes. Some adore you, some roast you. |
| **Hatches from eggs** | 41 creatures, one to an egg. You begin with two eggs, and every level brings another. Who is in it is a surprise, from one star to five. |
| **Runs where you do** | Beside the prompt in the terminal and the desktop app, strolling above it in VS Code. |
| **Speaks seven languages** | English, Polish, German, Spanish, French, Japanese and Brazilian Portuguese. |
| **Keeps to its budget** | It spends only the tokens you put in its bowl. When the bowl is empty, it uses none. |

## 🔄 How it works

There is nothing to set up and nothing to look after. You work as always, and the pet follows along:

| When | What the pet does |
| --- | --- |
| 💬 **You send a prompt** | The pet may comment on what you are up to. |
| 🔨 **Claude works** | The pet works too, and every two minutes takes a break for one of its big scenes. |
| 💥 **A command fails** | The pet is sad, panics or enjoys it, depending on who it is. |
| 🎉 **A turn ends** | The pet is glad, and after a minute or more of work celebrates with a big scene. |
| 💤 **Nothing happens** | The pet idles, plays a big scene, is bored after a minute and naps two minutes later. |
| 💛 **You click it** | The pet is glad, in a burst of confetti, and now and then says something. |
| 🪦 **You click it far too fast** | The pet gets hurt, then lies in a grave of its own, from which it rises by itself. |

<div align="center">

![A mouse pointer clicking a grumpy cat beside the terminal prompt: it is glad and little fish fly, too many fast clicks hurt it, it lies in a cardboard box with a cross, and then it climbs out and complains](media/clicks.gif)

</div>

Every creature has two big scenes, little stories of about five seconds that it plays in turn, with a line about how that went. It moves less if your system asks for reduced motion.

It never holds you up: there is one bubble at a time, a click closes it, and no hook waits for the pet to think.

### In VS Code

The panel has no room beside the prompt, so the pet strolls above it, with buttons for everything you would otherwise type. Here a rubber duck does what rubber ducks do best: it listens, and asks the question that leads to the bug. The arrow in the corner folds it all to one line when you need the room.

<div align="center">

![A rubber duck with headphones strolling above the prompt of the VS Code panel: it stops at a failed test to ask what was expected and what came out instead](media/panel.gif)

</div>

## 🍪 Feeding

Out of the box a pet says lines written for it. Feed it, and it comments on your work **in its own words**, through Haiku on your own Claude account.

```
/sidelings feed 50k
```

<div align="center">

![The menu of a beaver: twig, bark, birch and log, each with its tokens and its estimated price](media/feed.gif)

</div>

- **Nothing is bought.** A dish is leave to use up to that many tokens.
- **What it costs.** A remark takes about 2,200 tokens, as measured, so 50,000 tokens are about 22 remarks and about a cent.
- **You stay in control.** The emptier the bowl, the rarer the remarks, and `/sidelings punish` takes tokens back at any time.

## 🥚 Eggs and levels

<div align="center">

![A speckled egg drawn in dots: it rocks, shakes harder and harder and cracks, and rays of light come out of it](media/egg.gif)

</div>

Your first two eggs wait in `/sidelings pets`. Open one, and whoever hatches moves in beside your prompt. The second egg you open has better chances of two or three stars; from the third on, the chances are the usual ones.

- ⏳ **Earning EXP.** You earn it together: for the time Claude works with your pet out, for its own remarks and, now and then, for petting it. Feeding earns nothing.
- 🆙 **Levelling up.** 1,500 EXP are a level, and every level is an egg with somebody you do not have yet.
- 🐣 **Opening eggs.** A bubble tells you about a new level, and the egg waits until you like. Close the window half way, and it still waits, with the same creature in it.

The more stars, the rarer. The chance of each in an egg:

| Stars | Rarity | Chance |
| :---: | --- | ---: |
| ![1 star](https://img.shields.io/badge/★-c3cbd8) | common | 55% |
| ![2 stars](https://img.shields.io/badge/★★-35c98e) | uncommon | 27% |
| ![3 stars](https://img.shields.io/badge/★★★-5aa9ff) | rare | 12% |
| ![4 stars](https://img.shields.io/badge/★★★★-b07cff) | epic | 5% |
| ![5 stars](https://img.shields.io/badge/★★★★★-ffd257) | legendary | 1% |

Your level and EXP are on `/sidelings profile`. None of this costs tokens, and the settings can start it all over.

## 🐾 Creatures

There are **41 creatures**, some common and some epic. Here are a few; the others you will have to meet yourself.

<div align="center">

![A rubber duck, a beaver, a grumpy cat and a dragon, each in its big scene, above four question marks](media/creatures.gif)

</div>

### Everyone has a personality

No two of them talk alike. Here are the same few minutes of work beside a grumpy cat, who expected nothing better of you, and beside an axolotl, for whom every day is the first day at work:

<div align="center">

![Two terminals side by side. At failing tests the grumpy cat says: I knew about that error. I preferred to watch. The axolotl says: An error! My first one up close. May I take a photo?](media/characters.gif)

</div>

Each one has a character card, with what it likes, what it cannot stand and how much mercy you can expect:

<div align="center">

![The character card of the grumpy cat: four stars, likes failing tests, dislikes being thanked, roast master 100%](media/card.gif)

</div>

## 💬 Commands

| Command | What it does |
| --- | --- |
| `/sidelings pets [name \| hide]` | Opens your eggs and creatures; a name chooses who is out, `hide` puts everybody away. |
| `/sidelings stats` | Shows the character card. |
| `/sidelings profile` | Shows your own card: level, EXP, messages, streak, favourite pet and tokens. |
| `/sidelings feed [amount]` | Puts tokens in the bowl, such as `50k`; without an amount it opens the menu. |
| `/sidelings punish [amount]` | Takes tokens back, all of them without an amount. |
| `/sidelings pet` | Pets it; a click does the same. |
| `/sidelings sleep`, `wake` | No remarks and no tokens used until you wake it. |
| `/sidelings special` | Plays its two big scenes in turn. |
| `/sidelings settings` | The language, how it speaks to you, clearing your profile, and starting over with new eggs. |

<details>
<summary>More commands</summary>

| Command | What it does |
| --- | --- |
| `/sidelings language [name]` | The language of the pet and its menus. |
| `/sidelings gender [he \| she \| any]` | How the pet speaks to you in languages whose grammar asks for it; `any`, the default, gives no gender away. |
| `/sidelings happy`, `sad`, `bored`, `eat`, `work`, `idle`, `petted`, `hurt`, `grave`, `risen` | Plays an animation. |

</details>

## 🔒 Tokens and privacy

| Tokens and data | What happens |
| --- | --- |
| **Sent for a remark** | The start of your prompt, short notes of what happened, with file names, the start of Claude's answer without its blocks of code, and your local day and time. |
| **Never sent** | The commands that ran, their output and the contents of your files. |
| **Stored** | On your computer only; there is no server and no account of ours. No prompts or answers, only counts, settings and your creatures. |
| **Spent** | Only tokens from the bowl, which all your sessions share; none while it is empty, or the pet is hidden or asleep. |

While you are idle, the pet makes at most one remark of its own words in each session, and only with the window in focus. The details are in the [privacy policy](PRIVACY.md).

## 💾 Your save

Your creatures, level, EXP, bowl, statistics and settings are all in one small file, in `~/.claude/plugins/store/`. Its name depends on how you installed Sidelings:

| Installed | File |
| --- | --- |
| From the marketplace | `sidelings_sidelings-f108c7731010.json` |
| From a clone | `sidelings_inline-f416a8829568.json` |

- **Back it up.** Copy the file somewhere safe.
- **Move to another computer.** Install Sidelings there, close Claude Code and put the file in the same folder.
- **Change the way you installed it.** The two do not share a save, so you would begin with new eggs. Close Claude Code and copy the file under the other name.

A copy replaces the save that is already there, so keep that one first if you want it.

## 🔧 Development

```sh
npm install
npm run check      # types, validation, tests and the number of files
npm run preview    # draws every creature and opens a page with them: spoilers!
npm run media      # makes the pictures of this page again, with Chrome or Edge
```

`npm run check` needs `.claude-plugin/types/`, which Claude Code writes the first time it loads the mod with `--plugin-dir`.

The layout of the code and its rules are in [CLAUDE.md](CLAUDE.md), the decisions behind it in [.claude/rules](.claude/rules).

<details>
<summary>Add a creature</summary>

1. `npm run new -- red-panda` makes `src/creatures/catalog/red-panda/` from a starter drawing.
2. Draw its left half in `index.ts`, from which all frames are built, and say in `manner` how it speaks. Its four foods go in `menu.ts`, its two big scenes in `special.ts` and `encore.ts`, what it does when clicked in `reactions.ts` and its words in `lines.ts`. What every creature must have is in [src/creatures/CLAUDE.md](src/creatures/CLAUDE.md).
3. `npm run preview -- red-panda` draws only this one: every pose, every animation and its food, in `.preview/`.
4. `npm run check` tells whether it keeps the rules.

To remove one, delete its folder, run `npm run new` without a name and take it out of `tests/reactions.test.ts`.

</details>

## 📄 License

Copyright © 2026 Damian Walęciuk. All rights reserved.

Sidelings is free to install and use, at work too, and you may change your own copy. You may not redistribute or sell it, or use its creatures, drawings or texts elsewhere, without written permission. The full terms are in [LICENSE](LICENSE).

<sub>The GIFs on this page are drawn by the mod's own code, in a made-up conversation that goes faster than a real one. They are not recordings of a session.</sub>
