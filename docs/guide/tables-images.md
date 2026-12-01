# Tables and images

## Rules tables

A rules table is a grid of game pieces: every card, tile or character with its picture and what it does. Click one and it expands to full size; when printing, they all expand.

Mark the spot:

```html
<div data-rulebook-table="pieces"></div>
```

Then give it data:

```js
loadRulebook({
    tables: {
        pieces: {
            config: {
                icons: { /* the same icon config as above */ }
            },
            data: {
                knight: { heading: "Knight", desc: "Moves two squares and attacks once." },
                bishop: { heading: "Bishop", desc: "Moves diagonally any distance." }
            }
        }
    }
});
```

Each entry takes `heading`, `desc` and `class`. The keys are the piece ids, and they are what an icon is looked up by.

The table supports spritesheets only, because that is the only sane way to show fifty pictures without fifty requests. If you want one image per entry, give that entry its own `sheetURL` and `sheetWidth: 1`.

In Hugo, the `rules-table` shortcode with `rules-table-entry` inside writes the same markup, and you fill the description with the shortcode's body.

## Images

Images are just images. They become clickable automatically.

```html
<img src="/images/board.png" alt="The board">
```

`alt` is worth writing: it is what a screen reader says and what appears if the image fails to load. The framework copies it into the fullscreen overlay's title.

In Hugo:

```html
{{< rules-image src="/images/board.png" alt="The board" >}}
{{< rules-image-sidebar src="/images/token.png" alt="A token" >}}
```

The second one floats into the margin.

## A gallery

There is no carousel or gallery component. Several images in a row is a flexbox in your own CSS, and the fullscreen overlay handles the viewing. That keeps the framework from growing a lightbox nobody asked for.

## Sizes

Images are shown at their natural size, capped by the content width. Nothing is generated or resized at build time, so export them at the size you want to serve. A 4000-pixel board photo will be downloaded at 4000 pixels.

## Print

Rules tables unfold fully when printing, because a folded card is a card the reader cannot see on paper. Images print at the size they are displayed at.
