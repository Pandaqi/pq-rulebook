/* Runs the freshly built package the way a consumer does: imports the ESM entry points, then evaluates
 * the standalone IIFE bundle.
 *
 * `bun build` only proves the module graph *resolves*; a vendored module that resolves but does not
 * load still bundles fine and only throws at evaluation time. `bun run build` calls this, so
 * `npm publish` -- which goes through `prepublishOnly` -- cannot ship a build that throws on import.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

/* The library lays out a page in a browser, so a few modules touch DOM classes while they are being
 * defined. Give it the handful a browser would have, so the smoke test can run outside one; it never
 * renders a rulebook, so these stubs are not implemented. */
const DOM_STUBS = [
    ["DOMParser", class DOMParser { parseFromString() { return { querySelectorAll: () => [] }; } }],
    ["MutationObserver", class MutationObserver { observe() {} disconnect() {} }],
    ["document", { createElement: () => ({}), documentElement: {}, head: {}, body: {}, addEventListener() {} }],
    ["navigator", { userAgent: "smoke" }],
];
for(const [name, value] of DOM_STUBS) { globalThis[name] ??= value; }

const dist = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");
const entry = (file) => pathToFileURL(join(dist, file)).href;

const library = await import(entry("index.js"));
assert.equal(typeof library.loadRulebook, "function", "dist/index.js does not export loadRulebook()");
assert.equal(typeof library.registerRulesAidMounter, "function", "dist/index.js does not export registerRulesAidMounter()");

const standaloneOnly = await import(entry("global.js"));
assert.equal(typeof standaloneOnly.loadRulebook, "function", "dist/global.js does not export loadRulebook()");

const standalone = readFileSync(join(dist, "pq-rulebook.global.js"), "utf8");
new Function(standalone)();

assert.equal(typeof globalThis.PQ_RULEBOOK.loadRulebook, "function", "the IIFE bundle does not define PQ_RULEBOOK.loadRulebook");

const rulesAidEntry = await import(entry("rules-aid/index.js"));
assert.equal(typeof rulesAidEntry.loadRulebook, "function", "dist/rules-aid/index.js does not export loadRulebook()");

const rulesAidGlobal = await import(entry("rules-aid/global.js"));
assert.equal(typeof rulesAidGlobal.loadRulebook, "function", "dist/rules-aid/global.js does not export loadRulebook()");

const standaloneRulesAid = readFileSync(join(dist, "pq-rulebook.rules-aid.global.js"), "utf8");
new Function(standaloneRulesAid)();

assert.equal(typeof globalThis.PQ_RULEBOOK.loadRulebook, "function", "the rules-aid IIFE bundle does not define PQ_RULEBOOK.loadRulebook");
assert.equal(typeof globalThis.PQ_RULEBOOK.registerRulesAidMounter, "function", "the rules-aid IIFE bundle does not export registerRulesAidMounter()");

console.log("smoke: dist/index.js, dist/global.js, both rules-aid entries and both IIFE bundles load");
