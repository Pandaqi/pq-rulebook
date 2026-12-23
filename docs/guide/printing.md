# Printing

The toolbar has two print buttons, and they are different tools.

## Print (Browser)

Calls the browser's print dialog. Nothing is paginated by a library: the library unfolds every section, the print stylesheet expands rules tables and hides the toolbar and fold arrows, and the browser breaks the pages where it wants.

That is fast, reliable, and has no page numbers.

## Print (Advanced)

Paginates the rulebook with [pq-webprint](https://github.com/Pandaqi/pq-webprint) — bundled with this library, so there is nothing to install, fetch or configure — and then prints. You get numbered pages, running headers (game title and current section) and the page size and margins from your `@page` rule.

While the preview exists, the live rulebook is hidden on screen and in print. After the print dialog closes, the preview is removed and the interactive rulebook returns.

It handles long paragraphs and list items across page breaks, keeps headings with their following text, avoids splitting `.remark` and table entries, repeats table headers on every page, and supports named pages (`page: name` with a matching `@page name` rule).

### Print CSS

Advanced print uses the same CSS as the page, including `@media print` blocks and `@page` rules, plus the named-string features for running headers:

```css
@page {
    size: A4;
    margin: 16mm 15mm 18mm;

    @top-left {
        content: string(game-title) "  ›  " string(section);
        font-size: 7.5pt;
    }
    @bottom-right {
        content: counter(page) " / " counter(pages);
    }
}
```

The rulebook's own stylesheet already declares the page size, margins, page numbers and header. The header gets its values from `string-set: rulebook-title attr(data-rulebook-title)` on the print source and `string-set: section attr(data-section-title)` on each section header, so you normally do not need to write any of this yourself.

## Checking before you print

Before sending a rulebook to a printer, print it yourself and look for:

- Sections that vanished.
- Images that moved to a page of their own.
- A table that split in a place that makes no sense.
- Headings at the bottom of a page, separated from their text.

All of those are layout problems, not bugs in your content, and most are fixed with a page-break rule in your own CSS.

## Printing to PDF

The browser's print dialog has "Save as PDF". That gives you a paged, numbered file. That is the one to send to a printer or attach to a store page.

## Page size and margins

The stylesheet sets A4-ish margins, and the toolbar has a print-margin setting (compact, normal, roomy). For anything else, use `@page` in your own CSS:

```css
@page {
    size: A4;
    margin: 18mm 16mm;
}
```

## What does not print

The toolbar, the fold arrows and the example buttons are hidden in print. Interactive examples cannot run on paper; their output stays where it is, so if you want an example in the printed version, generate it once and leave the result in the page.
