# Getting started

## Install

```bash
bun add @pandaqi/pq-rulebook
```

## Three steps

1. Write the rulebook in Markdown or HTML and put it inside an element with id `rulebook-content`.
2. Link the stylesheet.
3. Call `loadRulebook()`.

```html
<link rel="stylesheet" href="/node_modules/@pandaqi/pq-rulebook/dist/theme/style.css">

<main id="rulebook-content">
    <h2>Setup</h2>
    <p>Put the board in the middle of the table.</p>

    <h2>Turn</h2>
    <p>On your turn, do one action.</p>
</main>

<script type="module">
    import { loadRulebook } from "@pandaqi/pq-rulebook";
    loadRulebook();
</script>
```

That is enough. The library reads the content, turns the headings into foldable numbered sections, adds a toolbar with print, fold-all, dark mode and (when needed) an upload button, and initializes anything special it finds.

## Without a bundler

```html
<script src="https://unpkg.com/@pandaqi/pq-rulebook/dist/pq-rulebook.global.js"></script>
<script>PQ_RULEBOOK.loadRulebook();</script>
```

The standalone build carries the stylesheet inside it, so you don't need the `<link>`.

If you do link the stylesheet yourself, import `@pandaqi/pq-rulebook/global` instead of the main entry when bundling: the main entry also embeds the CSS, which would then download twice.

## Where the content comes from

By default, the element with id `rulebook-content`. Two other options:

```js
// a different element or class
loadRulebook({ container: "#my-rules" });

// a string you built yourself
loadRulebook({ text: markdownOrHtml });
```

`container` takes a CSS selector or an actual element. `text` takes the content as a string.

## When it runs

`loadRulebook()` is synchronous and safe to call in a module script at the end of the body. If your content is fetched later, call it after the fetch resolves.

The toolbar and sections are added to the page, so the source markup stays exactly as you wrote it. That matters for printing and for anyone reading the page without JavaScript: they get a plain, sensible document.

## Hugo

The package ships shortcodes for sections, examples, images, remarks and tables. See [Hugo](/guide/hugo). They are optional: a Markdown page works without them.
