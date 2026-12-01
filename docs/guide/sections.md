# Sections and references

## What a section is

Every `h2` becomes a section: a heading with a fold arrow, a number, and optionally an icon. Every `h3` inside it becomes a numbered subsection.

Sections are folded and unfolded by clicking the heading. A folded section keeps its heading visible and hides everything below it, which is how a long rulebook stays readable.

## Numbering

Numbering is automatic. `## Setup` is 1, `## Turn` is 2, and `### First game` under Turn is 2.1.

Do not put numbers in your headings. You would end up with "2. 2. Turn".

## Icons

Some section names are so common in rulebooks that the framework has an icon for them. If a heading matches one of these names, it gets that icon:

| Name | Used for |
| --- | --- |
| `Setup` | Everything before the first turn. |
| `Objective` | How the game ends and who wins. |
| `Gameplay` | Rounds, turn order, structure. |
| `Action` | What you actually do on a turn. |
| `Scoring` | How progress and points work. |
| `Expansion` | Expansions and variants. |
| `Options` | Lists of cards, tiles, characters. |
| `Beware` | A rule that must not be missed. |

The icons are greyscale so they can be tinted by the theme. Turn them off with `hideHeaderIcons: true`, or rename which headings get them with `headerIcons`.

## Your own icons

Icons are defined by spritesheet, so a rulebook can use dozens of them without dozens of requests.

```js
loadRulebook({
    icons: {
        sheet1: {
            sheetURL: "/images/icons.png",
            sheetWidth: 8,
            icons: {
                turn: { frame: 0 },
                card: { frame: 1 },
                dice: { frame: 2 }
            }
        }
    }
});
```

Then place one anywhere in the text:

```html
<div data-rulebook-icon="dice"></div>
```

An icon whose id matches a section heading is also added next to that heading, automatically. `hideHeaderIconsCustom: true` turns that off.

## Linking

Heading ids are generated from the text, so this works with no extra markup:

```md
The [setup](#setup) explains where everything goes.
```

The library unfolds whatever is needed to show the target, so a link into a folded section still lands.

## The toolbar

The rulebook adds a small toolbar at the top: a text-size control (A− and A+, from 80% to 150%), Print (Browser), and a More button that reveals the advanced options: Print (Advanced), Fold All, Unfold All, Expand Tables, Dark Mode, High Contrast, the table-of-contents toggle and the print margins. When the page is opened from disk, it also adds an upload button, because a local file cannot fetch images the browser did not ask for.

`toolbar: false` removes the whole bar. Individual buttons cannot be removed; hide the ones you don't want with CSS.
