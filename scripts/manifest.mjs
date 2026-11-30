/* What ships beside the compiled modules.
 *
 * `STATIC_FILES` are the files and folders the library does not compile: the polyfill and parser it
 * loads at runtime by URL, the stylesheet, and the two folders a site copies out of the package. The
 * build copies them into `dist` and `verify.mjs` checks them again afterwards, both from this one list,
 * so the two cannot drift apart.
 *
 * `BUNDLE_FILE` is the standalone <script> build, written by `bun build` rather than copied.
 */
export const STATIC_FILES = [
    ["src/parser/marked.esm.js", "parser/marked.esm.js"],
    ["src/paged.polyfill.js", "paged.polyfill.js"],
    ["src/theme/style.css", "theme/style.css"],
    ["src/hugo", "hugo"],
    ["src/static", "static"],
];

export const BUNDLE_FILE = "pq-rulebook.global.js";

// Everything a host has to serve for the library to work.
export const SHIPPED_FILES = [...STATIC_FILES.map(([, target]) => target), BUNDLE_FILE];
