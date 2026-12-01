# Writing the content

The rulebook is plain Markdown or HTML. There is almost nothing to learn: two class names and one custom tag.

## Headings

Headings are the structure. `h2` is a section, `h3` a subsection, and that is as deep as it goes.

```md
## Setup

Put the board in the middle of the table.

### First game

If this is your first game, use the short variant.
```

The library numbers them (`1`, `1.1`, ...) and gives each an id based on its text, so `## Some Expansion` becomes `#some-expansion`.

**Use headings properly.** Jumping from `h2` to `h5` breaks the numbering and the fold behaviour. The library does not fix it for you, on purpose: a rulebook that reads badly as plain text will read badly as a rulebook.

## The sidebar

Anything with the class `sidebar` floats to the margin:

```html
<aside class="sidebar">
    <p>If you are playing with two players, ignore this.</p>
</aside>
```

My Hugo shortcode for this is `rules-remark` (see [Hugo](/guide/hugo)). A paragraph in the sidebar is a good place for exceptions, variants, and the notes you would otherwise put in a footnote.

## The `custom` tag

Wrap your own interactive bits in `<custom></custom>`:

```html
<custom>
    <button id="roll-dice">Roll a die</button>
</custom>
```

The tag has no styling of its own. It is there to make it obvious which parts of the page the framework did not create, and to keep your elements from picking up the rulebook's own styles.

## Images

Images are clickable: click one and it opens fullscreen, click again to close.

```html
<img src="/images/board.png" alt="The board">
```

In Hugo, the `rules-image` shortcode writes the same thing with the right class, and `rules-image-sidebar` puts it in the margin.

There is no resizing or cropping in the framework. Prepare your images at the size you want them.

## Links

Normal anchor links work, and the library makes them better: linking to `#some-expansion` unfolds the sections needed to reach it and scrolls there.

```md
See [the expansion rules](#some-expansion).
```

That is why heading ids matter. Change a heading's text and every link to it breaks, which is the same trade every static site makes.

## What to leave out

No tables of contents (the headings do that), no page numbers (printing does that), and no "click here to fold" buttons (the sections do that). The less the source tries to do, the better the result.
