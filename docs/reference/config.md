# Configuration

Everything goes into one object:

```js
loadRulebook({ /* ... */ });
```

Every key is optional. With no argument, the library reads `#rulebook-content` and works out the title from the page.

## Content

| Key | Type | |
| --- | --- | --- |
| `text` | `string` | Use this text instead of an element on the page. |
| `container` | `string \| HTMLElement` | Where to read the content from. A selector or an element. |

## Title

| Key | Type | |
| --- | --- | --- |
| `title` | `string` | The game's name. Guessed from data attributes, meta tags, the page title or the URL when omitted. |
| `subtitle` | `string` | A line under the title. |
| `showTitle` | `boolean` | `false` hides the title block. |
| `titleHref` | `string` | Where clicking the title goes. Defaults to the game's main page for a `/rules/` URL. |

## Style

| Key | Type | |
| --- | --- | --- |
| `styles` | `string` | CSS, added after the default stylesheet. |
| `stylesheet` | `string \| string[]` | One or more stylesheet URLs. |
| `cssVars` | `object` | CSS custom properties, like `{ "--rb-accent": "#123456" }`. |
| `accent` | `string` | A colour, replacing the automatic per-game accent. |
| `fontSize` | `string` | Screen text size, like `"12px"`. |
| `fontBody` | `string` | Font family for the body. |
| `fontHeader` | `string` | Font family for the headings. |
| `theme` | `string` or `false` | A shared `.theme` by name or path. Left out, a rulebook without its own style wears the neutral theme; `false` keeps the plain stylesheet. |
| `sectionColors` | `boolean` | Default `true`: chapters get their own theme colour. |
| `className` | `string` | Extra classes on the wrapper. |

Print deliberately uses its own colours and type size. Override those with an `@media print` block in `styles`.

## Table of contents

| Key | Type | |
| --- | --- | --- |
| `toc` | `boolean` | Show the table of contents. Default `true`. |
| `tocPosition` | `"left" \| "right"` | Default `left`. |
| `tocInPrint` | `boolean` | Include it when printing. Defaults to the same value as `toc`. |

## Chrome

| Key | Type | |
| --- | --- | --- |
| `toolbar` | `boolean` | Show the toolbar. Default `true`. |

## Rules aid

| Key | Type | |
| --- | --- | --- |
| `rulesAid` | `boolean \| object` | `false` disables the rules-aid panel. An object sets `label`, `hint`, `panelTitle`, `closeLabel`, `autoBind`, `follow` and `mount`. Default: enabled when a tree host and a mounter exist. |

See [Rules aid](/guide/rules-aid) for the markup, entries and styling.

## Icons

| Key | Type | |
| --- | --- | --- |
| `headerIcons` | `string[]` | Which headings get a built-in icon. |
| `hideHeaderIcons` | `boolean` | Turn the built-in icons off. |
| `hideHeaderIconsCustom` | `boolean` | Don't add icons to headings that match one of your own icon ids. |
| `iconClass` | `string` | Class added to every icon. |
| `icons` | `object` | Your icon sheets and icons. |

The built-in names are `setup`, `objective`, `gameplay`, `action`, `scoring`, `upgrades`, `options` and `beware`.

## Examples and tables

| Key | Type | |
| --- | --- | --- |
| `exampleClass` | `string` | Class that marks an interactive example. |
| `examples` | `object` | Example id → its configuration. |
| `tableClass` | `string` | Class that marks a rules table. |
| `tables` | `object` | Table id → its data. |

[Interactive examples](/guide/examples) and [tables](/guide/tables-images) show the shapes of those objects.

## When it's ready

```js
loadRulebook({
    onReady: (api) => {
        console.log(api.getSections());
    }
});
```

`api` is the `RulebookAPI`: `getSections()`, `getSection(id)`, `getTables()`, `getExamples()`, `foldSections()`, `foldTables()`, `setTitle()`, `setTOCInPrint()`, `getHTML()`, `print()`, `refresh()` and `destroy()`. Every rulebook on the page is also registered on `window.PQRulebook`.

## A full example

```js
loadRulebook({
    container: "#rulebook-content",
    fontBody: "Raleway",
    fontHeader: "Dosis",
    accent: "#b5651d",
    cssVars: { "--rb-main-width": "46rem" },
    toolbar: true,
    tocPosition: "right",
    hideHeaderIcons: false,
    icons: {
        sheet1: {
            config: { sheetURL: "/images/icons.png", sheetWidth: 8 },
            icons: {
                turn: { frame: 0 },
                dice: { frame: 1 }
            }
        }
    },
    examples: {
        turn: {
            buttonText: "Generate a turn",
            callback: (sim) => { /* ... */ }
        }
    },
    tables: {
        pieces: {
            data: {
                knight: { heading: "Knight", desc: "Moves two squares." }
            }
        }
    }
});
```

## What you cannot configure

There is no option to reorder the toolbar, change the section hierarchy, or use a different page layout. Those are decisions the library makes on purpose; fighting them is a sign it is the wrong tool.
