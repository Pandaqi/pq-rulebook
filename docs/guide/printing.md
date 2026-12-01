# Printing

The toolbar has two print buttons, and they are different tools.

## Print (Browser)

Calls the browser's print dialog. Nothing is downloaded and nothing is paginated by a library: the library unfolds every section, the print stylesheet expands rules tables and hides the toolbar and fold arrows, and the browser breaks the pages where it wants.

That is fast, reliable, and has no page numbers.

## Print (Advanced)

Loads [Paged.js](https://pagedjs.org/) when you press it, then prints with proper page numbers, running headers and a table of contents that matches the pages. Better output, and slower; it can also break on odd browsers or sizes, which is why it is not the default.

The library does **not** ship Paged.js. It loads it from `pagedScriptURL`, which defaults to `/lib/paged.polyfill.js`:

```js
loadRulebook({
    pagedScriptURL: "/vendor/paged.polyfill.js"
});
```

Copy `dist/paged.polyfill.js` from the package to that URL, or point the option at your own copy.

### Don't include Paged.js yourself

It is loaded on demand for a reason. A Paged.js script on the page starts paginating the live document as soon as it runs, which changes the layout you see on screen and interferes with reading. The library sets `PagedConfig.auto = false` before loading it for the same reason. A `<script src="...paged...">` in your template undoes that.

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
