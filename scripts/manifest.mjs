/* What ships beside the compiled modules.
 *
 * `STATIC_FILES` are the files and folders the library does not compile: the parser it loads at
 * runtime by URL, the stylesheet, and the two folders a site copies out of the package. The
 * build copies them into `dist` and `verify.mjs` checks them again afterwards, both from this one list,
 * so the two cannot drift apart.
 *
 * `BUNDLE_FILE` is the standalone <script> build, written by `bun build` rather than copied.
 */
export const STATIC_FILES = [
    ["src/core/syntax-generated.js", "core/syntax-generated.js"],
    ["src/core/syntax-generated.d.ts", "core/syntax-generated.d.ts"],
    ["src/core/schema.json", "core/schema.json"],
    ["src/parser/marked-esm.js", "parser/marked-esm.js"],
    ["src/theme/style.css", "theme/style.css"],
    ["src/theme/engine/dress-generated.js", "theme/engine/dress-generated.js"],
    ["src/theme/engine/dress-generated.d.ts", "theme/engine/dress-generated.d.ts"],
    ["src/hugo", "hugo"],
    ["src/static", "static"],
];

export const BUNDLE_FILE = "pq-rulebook.global.js";
export const RULES_AID_BUNDLE_FILE = "pq-rulebook.rules-aid.global.js";

// Everything a host has to serve for the library to work.
export const SHIPPED_FILES = [...STATIC_FILES.map(([, target]) => target), BUNDLE_FILE, RULES_AID_BUNDLE_FILE];
