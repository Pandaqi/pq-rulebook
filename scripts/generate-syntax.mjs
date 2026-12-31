// The front matter of a .rulebook file is read by the family's own parser. It is bundled once from the
// vendored copy, so the published package needs no extra dependency. Run after `bun run vendor`.
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(import.meta.url), "../..");
const built = await Bun.build({
    entrypoints: [join(root, "vendor/wayward-syntax/src/core/parse.ts")],
    outdir: join(root, "src/core"),
    naming: "syntax-generated.js",
    format: "esm",
    minify: true,
});
if(!built.success) { for(const log of built.logs) { console.error(log); } process.exit(1); }
