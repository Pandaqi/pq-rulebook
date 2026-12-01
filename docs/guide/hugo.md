# Hugo

The package ships shortcodes and one partial in `dist/hugo`. They only write HTML with the right classes, so you can ignore them and write the same markup by hand.

## Shortcodes

| Shortcode | Parameters | |
| --- | --- | --- |
| `rules-image` | `src`, `alt`, `class` | An image with the rulebook's class. |
| `rules-image-sidebar` | `src`, `alt`, `class` | The same, floated into the margin. |
| `rules-remark` | | A `div.remark.sidebar` with your text inside. |
| `rules-example` | `id`, `class` | An empty spot for an interactive example. |
| `rules-table` | `class` | Wraps a rules table. |
| `rules-table-entry` | `heading`, `icon`, `class` | One entry in it. |

```html
## Turn

On your turn, do one action.

{{< rules-remark >}}
Two players: skip the first turn.
{{< /rules-remark >}}

{{< rules-example id="turn" >}}

{{< rules-table >}}
    {{< rules-table-entry heading="Move" icon="move" >}}
        Move one square in any direction.
    {{< /rules-table-entry >}}
    {{< rules-table-entry heading="Attack" icon="attack" >}}
        Remove a neighbouring piece.
    {{< /rules-table-entry >}}
{{< /rules-table >}}
```

## The partial

`dist/hugo/rules/list.html` renders a list of rules, used by my game pages. It is specific to my site; look at it if you want an example of generating sections from front matter, but do not expect it to fit your project.

## Installing them

Mount the package's Hugo folder into your layouts, or copy `dist/hugo` into your theme:

```toml
[[module.mounts]]
    source = "node_modules/@pandaqi/pq-rulebook/dist/hugo"
    target = "layouts"
```

## Loading the library

The shortcodes do not load JavaScript. Add the script once in your base template:

```html
{{ $js := resources.Get "js/rulebook.ts" | js.Build "js/rulebook.js" | fingerprint }}
<script type="module" src="{{ $js.RelPermalink }}"></script>
```

where `rulebook.ts` is `import { loadRulebook } from "@pandaqi/pq-rulebook"; loadRulebook();` plus your examples and tables.
