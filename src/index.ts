// The self-contained entry: the whole public surface (the list itself lives in global.ts) plus the
// built-in stylesheet, for a page that only loads the library and links no CSS of its own.
export * from "./global";

import { setEmbeddedRulebookStyles } from "./theme/apply-styles";
import { INLINE_STYLES } from "./theme/style-generated";

setEmbeddedRulebookStyles(INLINE_STYLES);

export * from "./theme/index";

// The one side effect of this entry besides its stylesheet: a page can use <pq-rulebook>.
import { defineRulebookElement } from "./ui/element";
export { defineRulebookElement } from "./ui/element";
export { mount, type Mounted, type MountRequest, type SiteSettings } from "./ui/mount";
defineRulebookElement();
