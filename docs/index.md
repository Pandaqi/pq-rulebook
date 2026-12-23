# PQ Rulebook

Turns a page of Markdown or HTML into an interactive rulebook for a board game: foldable sections, numbered headings that link to each other, clickable images, tables of game pieces, and randomly generated example turns.

![A rulebook, with a few sections unfolded](/pq-rulebook-example.png)

I use it for every game I publish at [Pandaqi](https://pandaqi.com). A rulebook as a web page can do things a PDF cannot: fold away the part you don't need yet, generate a fresh example turn when something is unclear, and open at the exact rule someone linked to.

Two warnings before you start:

- This is not a design tool. If you want a beautifully laid-out PDF, use Affinity Publisher or InDesign. Browsers are worse at that, and this library does not try to compete.
- It is opinionated. Sections and subsections only, headings that must make sense, and no custom markup to learn. That is the point: the source stays readable as plain text even without the framework.

## Start here

- [Getting started](/guide/getting-started) — a rulebook on a page.
- [Writing the content](/guide/content) — headings, the sidebar, images, links.
- [Sections and references](/guide/sections) — folding, numbering, icons.
- [Tables and images](/guide/tables-images) — the game piece overviews.
- [Interactive examples](/guide/examples) — the interesting part.
- [Printing](/guide/printing) — browser print, advanced pagination and page numbers.
- [Configuration](/reference/config) — every option.
