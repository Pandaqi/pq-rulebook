/* Entry for the standalone browser build (`dist/pq-rulebook.global.js`).
 *
 * It uses `index.ts` (not `global.ts`) on purpose: a page that loads a single <script> tag gets the
 * built-in stylesheet embedded too, so it needs no extra <link>. Bundlers should import the package
 * instead: they resolve `@pandaqi/pq-rulebook/global` when the page links the stylesheet itself.
 */
import * as pqRulebook from "../src/index";

(globalThis as any).PQ_RULEBOOK = pqRulebook;
