# Roadmap

I improve this system whenever I create a new rulebook (and/or need some new functionality). But it's really a very tiny system that won't need many more features. 

## Features

The general wish list is ...

* DIST: Bundled JS for use as static file (instead of imported TypeScript).




## Niceties

* MORE INTERACTIVITY: 
  * Easy support for animations / videos
  * More tools for the interactive examples (once I've made enough to see patterns and what functionality is most needed)

## V1 -> V2 Migration Changelog

CHANGES v1->v2:

* Removed all "blocks"
  * Every block is just its heading (starting at H2)
  * Double-view is reduced to just the image as a `rules-image-sidebar` (might want to move these + remarks to be _higher_ as they float to the right)
* InteractiveExampleGenerator + InteractiveExampleSimulator are gone. Instead, everything is just InteractiveExample. All games should use that system now---they can, even if they draw something in a custom way.
* Marking examples now requires `data-rulebook-example="id"` set
* Marking rules tables now requires `data-rulebook-table="id"` set
  * In code, we just push the data into the `config` for loadRulebook. (The data which we put into the direct functions before.)
* You can now support custom icons with `data-rulebook-icon="id"`, which uses spritesheet + sheetdata you put in on creation
* Because this draws from the same shared CONFIG, it probably needs to update too after the CONFIG itself changed shape