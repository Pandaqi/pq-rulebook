# Styling

The stylesheet is `dist/theme/style.css`, also available as `@pandaqi/pq-rulebook/style.css`. It is deliberately plain: a content column, a margin column, and enough typography to be readable.

## Variables

Everything worth changing is a CSS custom property:

| Variable | Used for |
| --- | --- |
| `--rb-bg` | Page background. |
| `--rb-ink` | Body text. |
| `--rb-muted` | Quieter text: captions, hints. |
| `--rb-panel` | Panels and cards. |
| `--rb-accent` | Links, numbers, the active icon. |
| `--rb-accent-soft` | Hover states and highlights. |
| `--rb-border` | Rules and dividers. |
| `--rb-main-width` | Width of the content column. |
| `--rb-sidebar-width` | Width of the margin column. |
| `--rb-toc-width` | Width of the table of contents. |
| `--rb-header-icon-size` | Size of the section icons. |
| `--rb-table-icon-size` | Size of the icons inside rules tables. |
| `--rb-font-size` | Base text size. |
| `--rb-font-scale` | The toolbar's text-size multiplier. |
| `--rb-radius` | Corners. |
| `--rb-shadow` | Shadows. |
| `--rb-sticky-offset` | Where sticky things stop. |
| `--body-font`, `--header-font` | Font families. |
| `--main-width`, `--max-content-width` | Overall layout width. |
| `--bg-color`, `--color-light`, `--color-dark` | Page colours, also used for the TOC. |
| `--padding-m`, `--padding-xs`, `--margin-m` | Spacing. |
| `--border-radius`, `--border-radius-m` | More corners. |

```css
:root {
    --rb-accent: #b5651d;
    --rb-main-width: 48rem;
    --header-font: "Dosis";
}
```

The cleanest way to set these is `cssVars` in the config, which writes them for you.

## Display modes

The toolbar toggles a class on `<body>`: `display-mode-light`, `display-mode-dark` or `display-mode-contrast`. That is where the dark and high-contrast palettes live, so overriding a colour means doing it in the mode you care about:

```css
body.display-mode-dark {
    --rb-accent: #e0a96d;
}
```

Printing uses its own colours and type size on purpose. Whatever you change for the screen, check that it also reads well on paper; `@media print` in `styles` is the place for that.

## Structure

```
.rulebook-shell
├── .rulebook-toolbar
├── .rulebook-title
└── .rulebook-layout
    ├── .rulebook-toc
    └── .rulebook-main
        └── .rulebook-section
            ├── .rulebook-section-header  [data-level] [data-folded]
            └── .rulebook-section-content
```

Sections nest, so a level-3 section lives inside its level-2 parent. Fold state is an attribute, not a class:

```css
.rulebook-section-header[data-folded="true"] + .rulebook-section-content { display: none; }
```

Other names you may want: `.rulebook-table`, `.rulebook-example`, `.rulebook-progress-bar`, `.rulebook-toast`, `.rulebook-icon`, `.rulebook-image-overlay`.

## Shared themes

`theme: "forest"` wears `themes/forest/forest.theme`, the same file our quizzes and escape rooms use, on screen and on paper.

A rulebook wears a theme only on the self-contained entries. It stays as it is with `styles`, `stylesheet`, `cssVars`, `accent`, `fontBody`, `fontHeader`, a linked stylesheet marked `data-rulebook-default-styles`, or `theme: false`. A site on the `/global` entry adds `import "@pandaqi/pq-rulebook/theme"` to use `theme`.

## Your own CSS

Prefer `styles`, `stylesheet` or `cssVars` over editing the theme. The theme is small on purpose and will be replaced by updates.

If you need a different aesthetic entirely, copy `style.css`, change it, and don't link the theme at all. Nothing in the JavaScript depends on specific styles, only on class names.
