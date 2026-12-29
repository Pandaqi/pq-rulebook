import { resolveTheme, THINGS, toCss } from "../../../vendor/wayward-syntax/src/entries/theme.ts";
import { colourMap, declarations, lines, wearAttributes, wearCss } from "../../../vendor/wayward-syntax/src/entries/theme-web.ts";
import neutralFont from "../../../vendor/wayward-syntax/src/modules/theme/neutral/neutral-font.css" with { type: "text" };

export { loadTheme, readTheme, wearOn } from "../../../vendor/wayward-syntax/src/entries/theme-load.ts";

const RULEBOOK_LOOK = {
    tool: "rulebook",
    wears: {
        title: "the name of the game",
        panel: "a table entry opened, an example, the rules aid",
        button: "the toolbar and example buttons",
        choice: "a card in a table",
        field: "a setting",
        picture: "a picture in the rules",
        tip: "a remark or quote",
        label: "the word above the name",
        bar: "the toolbar",
        line: "under the name",
    },
};

const MARKS = 8;
const WHITE_SPACE = { tip: ".6em .8em", panel: ".8em 1em", label: ".15em .6em" };

const resolve = (source, display) => resolveTheme(source ? [...source.texts] : [], {
    look: RULEBOOK_LOOK,
    folders: source ? [...source.folders] : [],
    display,
});

export const problems = (source) => resolve(source, "light").problems;

const soft = "color-mix(in srgb,var(--rb-accent) 10%,var(--theme-surface))";

const VARIABLES = [
    "--bg-color:var(--theme-paper)",
    "--text-color:var(--theme-ink)",
    "--color-light:var(--theme-paper)",
    "--color-dark:var(--theme-ink)",
    "--rb-ink:var(--theme-ink)",
    "--rb-bg:var(--theme-paper)",
    "--rb-panel:var(--theme-surface)",
    "--rb-border:color-mix(in srgb,var(--theme-line) 45%,var(--theme-paper))",
    "--rb-muted:var(--theme-muted)",
    "--rb-accent:var(--theme-accent)",
    `--rb-accent-soft:${soft}`,
    "--rb-aid-on-accent:var(--theme-accent-ink)",
    "background-color:var(--theme-paper)",
    "color:var(--theme-ink)",
];

const TREE_TOKENS = {
    page: "var(--theme-paper)",
    surface: "var(--theme-surface)",
    "surface-2": "var(--theme-surface)",
    "surface-3": "var(--theme-raised,var(--theme-surface))",
    text: "var(--theme-ink)",
    "text-muted": "var(--theme-muted)",
    "text-inverse": "var(--theme-paper)",
    primary: "var(--theme-accent)",
    "primary-strong": "var(--theme-accent)",
    "primary-soft": "var(--theme-raised,var(--theme-surface))",
    "on-primary": "var(--theme-accent-ink)",
    success: "var(--theme-good)",
    warning: "var(--theme-warn)",
    error: "var(--theme-bad)",
    focus: "var(--theme-focus)",
    border: "var(--theme-line)",
    "border-strong": "var(--theme-line)",
    "honey-soft": "var(--theme-raised,var(--theme-surface))",
    "honey-strong": "var(--theme-accent)",
    "fern-soft": "var(--theme-surface)",
    "font-body": "var(--theme-font-body,var(--body-font))",
    "font-heading": "var(--theme-font-heading,var(--header-font))",
};

const treeRules = (root) => `${root} .pq-tree{${Object.entries(TREE_TOKENS).map(([name, value]) => `--pq-${name}:${value};`).join("")}}`;

const shapeVariables = (theme) => [
    theme.written.includes("fonts.body") ? "--body-font:var(--theme-font-body)" : "",
    theme.written.includes("fonts.heading") ? "--header-font:var(--theme-font-heading)" : "",
    theme.written.includes("shape.corner") ? "--rb-radius:var(--theme-corner);--border-radius:var(--theme-corner)" : "",
].filter(Boolean);

const wearer = (root) => ({
    root,
    states: { selected: ".rulebook-table-entry-unfolded" },
    icons: {},
    cover: ".rulebook-title",
    confetti: ".rulebook-confetti",
    base: "--w-surface:var(--rb-panel);--w-ink:var(--rb-ink);--w-line:var(--rb-border);--w-accent:var(--rb-accent);--w-accent-ink:var(--theme-accent-ink);--w-good:var(--theme-good);--w-heading:var(--header-font);--w-title-margin:auto",
});

const headerRules = (root) =>
{
    const header = `${root} .rulebook-section-header`;
    const mark = "var(--rb-mark,var(--theme-accent))";
    const marks = Array.from({ length: MARKS }, (_, at) =>
    {
        const own = `[data-mark="${at + 1}"]`;
        return `${root} :is(.rulebook-section:has(>.rulebook-section-header ${own}),.rulebook-section-header:has(${own})){--rb-mark:var(--theme-mark-${at + 1})}`;
    });
    return [
        ...marks,
        `${header}{background:color-mix(in srgb,${mark} 16%,var(--theme-surface));color:var(--theme-ink);border-left:.4em solid ${mark}}`,
        `${header}:is([data-level="3"],[data-level="4"],[data-level="5"],[data-level="6"]){background:transparent;border-left-width:3px}`,
        `${header}:is([data-level="4"],[data-level="5"],[data-level="6"]){border-left:0;border-bottom:1px solid var(--rb-border)}`,
        `${root} :is(h1,h2,h3,h4,h5,h6){font-weight:var(--theme-heading-weight,900);text-transform:var(--theme-heading-case,none)}`,
    ];
};

const roomRules = (theme, root) => [
    ...Object.entries(WHITE_SPACE).map(([thing, space]) => `${root} [data-thing="${thing}"][data-thing]{padding:${space}}`),
    `${root} .rulebook-title-label[data-thing]{width:fit-content;margin-inline:auto}`,
    `${root}[data-wears~="line"] .rulebook-title{border-bottom:0}`,
    `${root} .rulebook-title{position:relative}`,
    `${root} .rulebook-toolbar[data-thing]{border-radius:0;border-inline-width:0}`,
    theme.written.includes("shape.align") && theme.shape.align !== "center" ? `${root} .rulebook-title-label[data-thing]{margin-inline:0 auto}` : "",
];

const background = (theme, root) =>
{
    if(!theme.art.background?.length) { return ""; }
    const strength = Number.parseFloat(theme.art["background-strength"]?.[0] ?? "1");
    const veil = `color-mix(in srgb,var(--theme-paper) ${Math.round((1 - strength) * 100)}%,transparent)`;
    const sheet = `${root} .rulebook-layout{background-color:var(--theme-paper);border-radius:var(--rb-radius);margin-block:1em;padding-block-end:2em}`;
    return `@media screen{${sheet}${root}{background-image:linear-gradient(${veil},${veil}),var(--theme-background);background-size:auto,cover;background-attachment:fixed}}`;
};

const paperRules = (theme, root, url) =>
{
    const colours = lines(colourMap(theme, theme, url));
    const both = `${root},${root}.display-mode-dark`;
    const accent = `--rb-accent:var(--theme-accent)!important;--rb-accent-soft:${soft}!important`;
    const header = `${root} .rulebook-section-header`;
    return `@media print{${both}{${colours}${VARIABLES.join(";")};${accent};color-scheme:light;background-image:none}${root} .rulebook-title-label[data-thing]{margin-inline:0 auto}${root} .rulebook-layout{margin-block:0}` +
        `${header}{background:transparent!important;color:var(--theme-ink)!important;border:0!important;border-bottom:1.5px solid var(--rb-mark,var(--theme-accent))!important;border-radius:0}}`;
};

export const dress = (source, url, selector) =>
{
    const light = resolve(source, "light");
    const dark = resolve(source, "dark");
    const root = `${selector}:not(.display-mode-contrast)`;
    const own = lines(declarations(light, url));
    const rules = [
        ...(source ? fontFaces(light, url) : [neutralFont]),
        `${root}{color-scheme:light;${own}${[...VARIABLES, ...shapeVariables(light)].join(";")}}`,
        `${root}.display-mode-dark{color-scheme:dark;${lines(colourMap(dark, dark, url))}}`,
        wearCss(light, wearer(root), url),
        ...headerRules(root),
        ...roomRules(light, root),
        background(light, root),
        treeRules(root),
        paperRules(resolve(source, "print"), root, url),
    ];
    return {
        css: rules.filter(Boolean).join("\n"),
        attributes: { ...wearAttributes(light), "data-themed": "on" },
        sheets: light.css ? [url(light.css)] : [],
        things: THINGS,
    };
};

function fontFaces(theme, url)
{
    return toCss(theme, url).split("\n").filter((line) => line.startsWith("@font-face"));
}
