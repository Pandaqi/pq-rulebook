/* Entry for the standalone browser build WITH the rules aid inside
 * (`dist/pq-rulebook.rules-aid.global.js`).
 *
 * It uses `src/rules-aid` (the embedded stylesheet variant) so one <script> tag carries the rulebook,
 * its styles and the rules-aid engine.
 */
import * as pqRulebook from "../src/rules-aid";

(globalThis as any).PQ_RULEBOOK = pqRulebook;
