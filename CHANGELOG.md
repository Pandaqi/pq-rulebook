# Changelog

## 1.2.0 (not released)

- A `.rulebook` file: front matter and Markdown.
- `<pq-rulebook src="game.rulebook">` and `mount(element, options)`. A site can pass `lang`, `display`, `motion` and `sound`, and change them later.
- `loadRulebook({ contained: true })` keeps everything inside the rulebook's own wrapper.
- A command: `pq-rulebook new`, `check`, `preview` and `export`.
- `describe` and `check` at `./core`, a schema of the front matter at `./schema`.
- `loadRulebook` itself works as before.
