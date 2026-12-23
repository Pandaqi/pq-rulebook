# Rules aid integration

`pq-rulebook` can show a **rules aid** (a decision tree from [`@pandaqi/pq-rules-aid`](https://rulesaid.pandaqi.com)) next to the rulebook:

* the tree hosts in the rulebook content (`<pq-rules-aid>` or any element with `data-rules-aid`) move into a panel;
* an **"Open Rules Aid"** launch bar becomes the first row of the rules: the same size and shape as a section heading, with a one-line hint;
* a **"Rules Aid"** button (the panel title) in the toolbar's always-visible row opens and closes the panel;
* on screens **78em and wider** the panel opens as a sticky third column on the right of the text (next to the table of contents);
* on narrower screens it opens as a **full-screen overlay** with a close button, a locked page behind it, `Escape` to close, and `Tab` kept inside the overlay;
* the launch bar hides while the panel is open; focus moves to the panel's close button and returns to the launch button on close (without scrolling the page);
* the tree mounts **lazily on first open**, once, and is kept mounted while the reader opens and closes the panel.
* the panel follows the rulebook's light, dark and contrast display modes, including the tree inside it, and uses the library's compact toolbar in the narrow side column.

A page without a tree host gets no button and no panel. With the **core** entry it also downloads no rules-aid code; the with-aid entries always carry the tree engine (~340 KB), so pick the entry per page if that matters (Pandaqi does: `load-assets.html` loads the with-aid entry and bundle only on pages that have a tree).

## Do I need a separate build?

`@pandaqi/pq-rules-aid` is a regular dependency of `@pandaqi/pq-rulebook`, but the **core entry does not import it**. The adapter is only imported by the opt-in entries and the opt-in browser bundle, so a site that never shows a tree ships no rules-aid code (the core IIFE bundle stays ~190 KB instead of ~520 KB).

| Build | Import / script | Stylesheet | Rules aid |
| --- | --- | --- | --- |
| Core ESM | `@pandaqi/pq-rulebook` | embedded | no mounter registered |
| Core ESM, no CSS | `@pandaqi/pq-rulebook/global` | link `dist/theme/style.css` | no mounter registered |
| **With aid** | `@pandaqi/pq-rulebook/rules-aid` | embedded | adapter registered |
| **With aid, no CSS** | `@pandaqi/pq-rulebook/rules-aid/global` | link `dist/theme/style.css` | adapter registered |
| Browser script | `dist/pq-rulebook.global.js` | embedded | no mounter registered |
| Browser script, **with aid** | `dist/pq-rulebook.rules-aid.global.js` | embedded | adapter registered |

Both browser scripts define `globalThis.PQ_RULEBOOK`.

The rulebook always draws the button and panel shell; the `/rules-aid` entries only register the mounter that fills the panel with `@pandaqi/pq-rules-aid`'s `mountRulebookTrees`. That means:

* a page that uses a with-aid entry needs **no extra code**: `loadRulebook()` just works;
* a page that uses the core entry can still supply a mounter itself (see below) without importing the adapter everywhere.

This is why the rules aid is not compiled into the core: rulebooks without a tree (or sites that do not use `pq-rules-aid` at all) should not download ~340 KB of tree engine.

## Usage

### 1. Put a tree host in the rulebook content

```html
<h2>Gameplay</h2>

<pq-rules-aid src="/games/naivigation/rules/round.ruletree" locale="en"></pq-rules-aid>
```

In Hugo with the `pq-rules-aid` shortcode, that is simply `{{< ruletree src="round.ruletree" >}}` (see [Hugo integration](#hugo--pandaqi)).

Every host normally moves to the panel. To keep one in the flow of the article instead (and mount it immediately), mark it inline:

```html
<pq-rules-aid data-rulebook-inline src="/trees/turn.ruletree"></pq-rules-aid>
```

A page with only inline hosts gets no button or panel. `[data-rules-aid]` works as a host selector too, if you prefer a plain element.

### 2. Load a with-aid entry

```ts
// bundler: one import, styles + adapter included
import { loadRulebook } from "@pandaqi/pq-rulebook/rules-aid";

loadRulebook();
```

```ts
// bundler, when the page links dist/theme/style.css itself
import { loadRulebook } from "@pandaqi/pq-rulebook/rules-aid/global";

loadRulebook();
```

```html
<!-- no bundler: one script, styles + adapter included -->
<script src="https://unpkg.com/@pandaqi/pq-rulebook/dist/pq-rulebook.rules-aid.global.js"></script>
<script>PQ_RULEBOOK.loadRulebook();</script>
```

Link `@pandaqi/pq-rules-aid/style.css` (or import it in the page bundle) as well: it styles the tree itself. `pq-rulebook`'s stylesheet styles the button, panel and overlay.

### 3. Configure (optional)

```ts
loadRulebook({
    rulesAid: {
        label: "Open Rules Aid",
        hint: "Not sure what to do? Follow the decision tree.",
        panelTitle: "Rules Aid",
        closeLabel: "Close rules aid",
        autoBind: true, // bind tree nodes to rulebook sections with the same id
        follow: true    // pan the tree to a section's node when its header is clicked
    }
});
```

| Key | Default | What it does |
| --- | --- | --- |
| `label` | `"Open Rules Aid"` | Text on the launch bar. |
| `hint` | `"Not sure what to do? Follow the decision tree."` | Line at the right of the launch bar and under the panel title. Set `""` to hide it. |
| `panelTitle` | `"Rules Aid"` | Heading of the panel (also its `aria-label`) and text of the toolbar button. |
| `closeLabel` | `"Close rules aid"` | Screen-reader label and tooltip of the close button. |
| `autoBind` | `true` | Passed to `mountRulebookTrees`: a tree node with `{rule: id}` opens that section. |
| `follow` | `true` | Passed to `mountRulebookTrees`: clicking a section header pans the tree to its node. |
| `mount` | registered mounter | Custom mounter, for a page that wants its own tree engine. |

Set `rulesAid: false` to turn the feature off entirely: the hosts stay in the article untouched and no button is drawn.

With the **core** entry (no adapter imported) the panel only appears when a mounter exists. Register one once:

```ts
import { loadRulebook, registerRulesAidMounter } from "@pandaqi/pq-rulebook";
import { mountRulebookTrees } from "@pandaqi/pq-rules-aid/rulebook";

registerRulesAidMounter(mountRulebookTrees);
loadRulebook();
```

`registerRulesAidMounter(null)` removes it again (useful in tests).

### Styling hooks

The panel is built from plain elements with stable class names:

```
.rulebook-layout
├── .rulebook-title
├── .rulebook-main
│   └── #rulebook-content
│       ├── .rulebook-aid-launch
│       │   └── .rulebook-aid-launch-button  (aria-expanded, aria-controls)
│       │       ├── .rulebook-aid-launch-icon
│       │       └── .rulebook-aid-launch-text
│       │           ├── .rulebook-aid-launch-label
│       │           └── .rulebook-aid-launch-hint
│       └── .rulebook-section …
└── aside.rulebook-aid               (data-rules-aid="present" | "open" on .rulebook-shell)
    ├── .rulebook-aid-header
    │   ├── .rulebook-aid-heading (.rulebook-aid-title, .rulebook-aid-hint)
    │   └── .rulebook-aid-close
    └── .rulebook-aid-body           (the moved tree hosts live here)

.rulebook-toolbar .rulebook-toolbar-primary
└── button.rulebook-aid-toolbar-button  (text: panelTitle; aria-expanded, aria-controls)
```

Tune the layout with CSS custom properties:

* `--rb-aid-width` (default `22em`): width of the right-hand column on wide screens.
* `--rb-aid-tree-height`: height of the tree inside the panel. Defaults to `min(62vh, 42em)` on wide screens and `calc(100vh - 7.5em)` in the narrow overlay. A `height` attribute on the tree host still wins.
* `--rb-*` tokens (accent, panel, border, …) are the normal rulebook theme tokens; the panel follows light, dark and contrast display modes.

While the narrow overlay is open, `body` has the class `rulebook-aid-locked` (`overflow: hidden`). In print the launch bar and the panel are hidden. A tree with `data-rulebook-inline` is never hidden, so it prints with the rules.

## Tree data and templates

`pq-rules-aid` ships templates (`@pandaqi/pq-rules-aid/templates/...`) and the Hugo shortcode/partials; the trees themselves are per-game data in your own site (for Pandaqi: `content/<game>/rules/<name>.ruletree`). Nothing in `pq-rulebook` needs to know about them.

## Hugo / Pandaqi

The studio site (`pandaqi-studio-dev`) wires this up as follows:

1. `package.json` depends on `@pandaqi/pq-rules-aid` (`^1.0.1`) next to `@pandaqi/pq-rulebook` and `@pandaqi/pq-game-material`.
2. `config.toml` mounts `node_modules/@pandaqi/pq-rules-aid/dist` at `assets/lib/pq-rules-aid` (for `style.css`) and `dist/hugo` at `layouts` (for the `ruletree` shortcode). Those mounts make `{{< ruletree src="turn.ruletree" >}}` work and let `resources.Get "/lib/pq-rules-aid/style.css"` find the tree stylesheet.
3. `themes/pandaqi-woodland/layouts/_partials/func/has-rules-aid.html` reports whether a page has a tree host; `load-page-styles.html` links the tree stylesheet (and the panel stylesheet when needed) only on those pages, and `load-assets.html` picks the wrapper entry and loads the rules-aid vendor bundle only on those pages.
4. `assets/lib/vendor/pq-rules-aid-global.ts` builds `/lib/vendor/pq-rules-aid.js` from `@pandaqi/pq-rules-aid/rulebook`; `assets/js/shims/pq-rules-aid-rulebook.js` lets a page bundle use that adapter without a second copy.
5. `themes/pandaqi-woodland/layouts/rules/list.html` writes the translated labels (from `data/i18n/{en,nl}.toml`: `rules_aid_open`, `rules_aid_hint`, `rules_aid_title`, `rules_aid_close`) onto `<article id="rulebook-content">` as `data-aid-*` attributes.

### Until the next pq-rulebook release

The npm release `@pandaqi/pq-rulebook@1.0.0` predates the built-in UI. Pandaqi therefore carries a **temporary** theme-side copy — scaffolding to delete after the next release, not a second implementation to maintain:

* `assets/lib/rulebook-with-aid.ts` draws the same DOM and behaviour with `loadRulebook({ onReady(api) })` and the adapter, reading the labels from the `data-aid-*` attributes; `assets/lib/rulebook-default-aid.ts` is the default rulebook entry for pages with a tree.
* `themes/pandaqi-woodland/assets/css/rulebook-aid.css` holds the panel CSS (the published stylesheet does not have it yet).
* Both step aside automatically once a newer `pq-rulebook` is installed: `load-page-styles.html` leaves the theme CSS out when the linked `pq-rulebook` stylesheet already contains `.rulebook-aid`, and the wrapper skips the page when the shell already has a rules-aid panel.

After releasing a new `pq-rulebook` (the release workflow bumps to the next version you pick — a patch by default, e.g. `1.0.1`, or `1.1.0` when you choose minor — and publishes), update Pandaqi with `bun install` / `bun update @pandaqi/pq-rulebook`. Then the cleaner setup becomes available (optional, everything already works):

* `rulebook-with-aid.ts` can call `loadRulebook({ ...params, rulesAid: config })` from the core entry, or entries can import from `@pandaqi/pq-rules-aid/rulebook`-free `/rules-aid` entry (via a shim for the generated global build);
* the theme's `rulebook-aid.css` and the wrapper can be deleted once the built-in UI and CSS are what you want.

### Release and update checklist

1. Release `@pandaqi/pq-rulebook` (GitHub Actions → Release) and `@pandaqi/pq-game-material` (so its `pq-webprint` dependency is `^1.0.0` on npm too, not `file:../pq-webprint`).
2. In `pandaqi-studio-dev` (and the live studio copy): `bun update @pandaqi/pq-rulebook @pandaqi/pq-game-material`.
3. Build with `hugo --gc --minify --cleanDestinationDir`. Check a rulebook page with a tree for the **Open Rules Aid** launch bar, the **Rules Aid** toolbar button, the right-hand panel on a wide window and the overlay on a narrow one.
4. Remove the theme-side fallback (`assets/lib/rulebook-with-aid.ts`, `rulebook-default-aid.ts`, `assets/css/rulebook-aid.css`) only after step 3 looks right. Until then it is duplicated scaffolding; do not add features to both copies.

## Tests

`bun test tests` covers the panel behaviours in `tests/rules-aid.test.ts` (host hoisting, lazy mount once, `Escape`, narrow overlay lock, custom labels, inline hosts, `rulesAid: false`, registered mounter, teardown) and the with-aid entry in `tests/rules-aid-entry.test.ts`.
