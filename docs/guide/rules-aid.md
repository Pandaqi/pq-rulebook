# Rules aid

A rules aid is a small decision tree that answers "what do I do now?" while reading the rules. `pq-rulebook` can place one next to the rulebook, powered by [`@pandaqi/pq-rules-aid`](https://rulesaid.pandaqi.com).

Put a tree host in the content and load the with-aid entry:

```html
<h2>Gameplay</h2>

<pq-rules-aid src="/trees/turn.ruletree"></pq-rules-aid>
```

```ts
import { loadRulebook } from "@pandaqi/pq-rulebook/rules-aid";

loadRulebook();
```

The reader now sees an **Open Rules Aid** launch bar as the first row of the rules — the same size and shape as a section heading — and a **Rules Aid** button in the toolbar's always-visible row. Either one opens the panel; the toolbar button also closes it. On wide screens (78em and up) the tree opens in a sticky column on the right of the text; on narrower screens it opens full-screen with a close button, `Escape` closes it, and `Tab` stays inside the overlay. While the panel is open the launch bar hides and focus moves to the panel's close button; closing returns focus to the launch button. The tree itself is only loaded the first time the panel opens. Pages without a tree host get no button, and when you keep the core entry (or pick the entry per page, as Pandaqi does) they load no rules-aid code either. The with-aid entries always include the tree engine (~340 KB).

## Entries and bundles

`@pandaqi/pq-rules-aid` is a dependency of `@pandaqi/pq-rulebook`, but only the with-aid entries import it. Keep the core entry if your pages never show a tree:

| | Import | Stylesheet | Tree engine |
| --- | --- | --- | --- |
| Core | `@pandaqi/pq-rulebook` | embedded | no |
| Core, no CSS | `@pandaqi/pq-rulebook/global` | `dist/theme/style.css` | no |
| With aid | `@pandaqi/pq-rulebook/rules-aid` | embedded | yes |
| With aid, no CSS | `@pandaqi/pq-rulebook/rules-aid/global` | `dist/theme/style.css` | yes |
| Browser script | `dist/pq-rulebook.global.js` | embedded | no |
| Browser script, with aid | `dist/pq-rulebook.rules-aid.global.js` | embedded | yes |

The tree's own styles live in `@pandaqi/pq-rules-aid/style.css`; link that stylesheet on pages with a tree. The button, panel and overlay styles are part of the rulebook stylesheet.

## Options

```ts
loadRulebook({
    rulesAid: {
        label: "Open Rules Aid",
        hint: "Not sure what to do? Follow the decision tree.",
        panelTitle: "Rules Aid",
        closeLabel: "Close rules aid",
        autoBind: true,
        follow: true
    }
});
```

| Key | Default | |
| --- | --- | --- |
| `label` | `"Open Rules Aid"` | Launch bar text. |
| `hint` | `"Not sure what to do? Follow the decision tree."` | Line at the right of the launch bar and under the panel title. `""` hides it. |
| `panelTitle` | `"Rules Aid"` | Panel heading and text of the toolbar button. |
| `closeLabel` | `"Close rules aid"` | Label of the close button. |
| `autoBind` | `true` | A tree node with a rule id opens that rulebook section. |
| `follow` | `true` | Clicking a section header pans the tree to its node. |
| `mount` | the registered mounter | Custom tree mounter. |

`rulesAid: false` disables the panel and leaves tree hosts in the article.

## Inline trees

Add `data-rulebook-inline` to keep a tree where it is in the text. Inline trees mount immediately and do not create a button or panel:

```html
<pq-rules-aid data-rulebook-inline src="/trees/turn.ruletree"></pq-rules-aid>
```

## Without the with-aid entry

The panel shell is part of the core rulebook, but it needs a mounter. Register the adapter yourself when you prefer to import things explicitly:

```ts
import { loadRulebook, registerRulesAidMounter } from "@pandaqi/pq-rulebook";
import { mountRulebookTrees } from "@pandaqi/pq-rules-aid/rulebook";

registerRulesAidMounter(mountRulebookTrees);
loadRulebook();
```

## Styling

The layout follows the rulebook's `--rb-*` tokens and display modes (light, dark, contrast); the mounted tree switches to a matching dark or high-contrast palette inside the panel too. The side panel uses the compact (phone-style) tree toolbar. Two properties tune the panel:

* `--rb-aid-width` (default `22em`): the right-hand column width on wide screens.
* `--rb-aid-tree-height`: the tree height. Defaults to `min(62vh, 42em)` in the side panel and `calc(100vh - 7.5em)` in the narrow overlay. A `height` on the tree host still wins.

The narrow overlay adds `rulebook-aid-locked` to `<body>` while open. Both the button and the panel are hidden when printing; inline trees are not.

For a page with several trees, each host moves into the panel in document order. See `RULES-AID.md` in the repository for the full class names and the Hugo / Pandaqi setup.
