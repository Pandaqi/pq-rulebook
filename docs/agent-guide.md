# Guide for agents

A rulebook is one plain text file, `.rulebook`: front matter and Markdown.

## Format

```
---
title: Treasure Tumble
summary: Grab the treasure first.
language: en
---

## Setup

Put the board on the table.

## Gameplay

Roll the die and move.
```

- `title` is required. Also: `id`, `subtitle`, `theme`, `maker`, `version`, `topics`.
- Each `##` heading is a section that folds.
- Pictures are ordinary Markdown pictures, beside the file.

## Commands

```
pq-rulebook new treasure-tumble
pq-rulebook check treasure-tumble.rulebook --json
pq-rulebook preview treasure-tumble.rulebook
pq-rulebook export treasure-tumble.rulebook
```

`check --json` prints `{ ok, problems: [{ file, line, what, why, fix }], data }`. Exit code 0 is good, 1 is a mistake in the file, 2 is wrong use.

## On a page

```html
<pq-rulebook src="treasure-tumble.rulebook" display="dark"></pq-rulebook>
```

```js
import { mount } from "@pandaqi/pq-rulebook";
const book = mount(element, { src: "treasure-tumble.rulebook" });
book.on("ready", () => {});
book.destroy();
```

A page that already holds its rules as HTML or Markdown keeps using `loadRulebook()`.
