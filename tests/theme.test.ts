import { beforeAll, describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createDOM, mountPoint } from "./dom";
import { stamp } from "../scripts/generate-theme.mjs";

createDOM();

const ROOT = join(import.meta.dir, "..");
const VENDOR = join(ROOT, "../../../ecosystem/wayward-syntax/scripts/vendor.mjs");
const THINGS = ["title", "panel", "button", "choice", "field", "picture", "tip", "label", "bar", "line"];
const CONTENT = `
<h2>Setup</h2><p>Shuffle the cards. <img src="board.webp" alt="The board"></p>
<blockquote><p>Never look at the deck.</p></blockquote>
<h2>Play</h2><p>Take a card, then pass.</p>
`;

let library: typeof import("../src/index");
let engine: typeof import("../src/theme/engine/dress-generated.js");

beforeAll(async () =>
{
    library = await import("../src/index");
    engine = await import("../src/theme/engine/dress-generated.js");
});

const read = async (path:string) => readFileSync(path, "utf8").replaceAll("\r\n", "\n");
const travel = async (name:string) => ({ source: (await engine.readTheme(join(ROOT, "tests", "travel", name, `${name}.theme`).replaceAll("\\", "/"), read))! });

const load = (params:Record<string, any> = {}, head = "") =>
{
    createDOM();
    document.head.innerHTML = head;
    const article = mountPoint(CONTENT);
    const all:any = { title: "Mice", tables: {}, ...params };
    library.loadRulebookCallback(all);
    return { article, params: all, api: all._api as import("../src/api").RulebookAPI };
};

const worn = () => document.querySelector("style[data-pq-theme-style]")?.textContent ?? "";
const marked = () => THINGS.filter((thing) => document.querySelector(`[data-thing="${thing}"]`) !== null);

describe("without a theme a rulebook wears the neutral theme", () =>
{
    test("colours, fonts and paper come from the core", () =>
    {
        const { api } = load();
        expect(document.body.getAttribute("data-themed")).toBe("on");
        expect(worn()).toContain("--theme-paper:#f7f4ef");
        expect(worn()).toContain("--theme-paper:#1c1a18");
        expect(worn()).toContain('font-family: "Figtree"');
        expect(worn()).toContain("--bg-color:var(--theme-paper)");
        expect(worn()).toContain("--body-font:var(--theme-font-body)");
        expect(document.body.style.getPropertyValue("--rb-accent")).toBe("");
        api.destroy();
    });

    test("paper is white, without shadow, and chapters stay readable", () =>
    {
        const { api } = load();
        const paper = worn().slice(worn().indexOf("@media print{"));
        expect(paper).toContain("--theme-paper:#ffffff");
        expect(paper).toContain(".rulebook-section-header");
        api.destroy();
    });

    test("the high contrast of the reader is left alone", () =>
    {
        const { api } = load();
        const sheet = worn().replace(/@font-face\s*\{[^}]*\}/g, "");
        for(const selector of sheet.match(/body\[data-pq-theme="\d+"\][^{,]*/g)!)
        {
            expect(selector).toContain(":not(.display-mode-contrast)");
        }
        api.destroy();
    });

    test("chapters get their own colour, unless that is turned off", () =>
    {
        const first = load();
        expect([...document.querySelectorAll("[data-mark]")].map((one) => one.getAttribute("data-mark"))).toEqual(["1", "2"]);
        first.api.destroy();
        const second = load({ sectionColors: false });
        expect(document.querySelector("[data-mark]")).toBeNull();
        second.api.destroy();
    });
});

describe("a rulebook with a style of its own looks as before", () =>
{
    const OWN:[string, Record<string, any>, string?][] = [
        ["its own colour", { accent: "#123456" }],
        ["its own CSS", { styles: "body { --rb-accent: red }" }],
        ["its own stylesheet", { stylesheet: "/mine.css" }],
        ["its own variables", { cssVars: { "--main-width": "40em" } }],
        ["its own font", { fontBody: "Georgia" }],
        ["a site that links the stylesheet", {}, '<link rel="stylesheet" href="/style.css" data-rulebook-default-styles>'],
        ["no theme on purpose", { theme: false }],
    ];

    for(const [what, params, head] of OWN)
    {
        test(what, () =>
        {
            const { api } = load(params, head);
            expect(worn()).toBe("");
            expect(document.body.hasAttribute("data-themed")).toBe(false);
            expect(marked()).toEqual([]);
            expect(document.querySelector("[data-mark]")).toBeNull();
            api.destroy();
        });
    }

    test("the built-in stylesheet and the entry for linking sites carry no theme", async () =>
    {
        const built = await Bun.build({ entrypoints: [join(ROOT, "src/global.ts")], target: "browser", external: ["@pandaqi/*"] });
        const code = await built.outputs[0]!.text();
        expect(code).not.toContain("Figtree");
        expect(code).not.toContain("--theme-");
        expect(readFileSync(join(ROOT, "src/theme/style.css"), "utf8")).not.toContain("--theme-");
    });
});

describe("the travel test", () =>
{
    for(const name of ["ravenwood", "vincent"])
    {
        test(`${name} dresses a rulebook without a change, on screen and on paper`, async () =>
        {
            const theme = await travel(name);
            expect(engine.problems(theme.source)).toEqual([]);
            const { api } = load({ theme });
            await library.themeReady();
            expect(document.body.getAttribute("data-wears")!.split(" ").sort()).toEqual([...THINGS].sort());
            expect(marked()).toEqual(THINGS.filter((one) => !["panel", "choice"].includes(one)));
            for(const thing of THINGS) { expect(worn()).toContain(`[data-thing="${thing}"]`); }
            expect(worn().slice(worn().indexOf("@media print{"))).toContain("--theme-paper:#ffffff");
            api.destroy();
        });
    }

    test("rules over a picture background lie on a sheet of the theme's paper", async () =>
    {
        const { api } = load({ theme: await travel("ravenwood") });
        expect(worn()).toContain(".rulebook-layout{background-color:var(--theme-paper)");
        expect(worn()).toContain("margin-inline:0 auto");
        api.destroy();
        const plain = load();
        expect(worn()).not.toContain(".rulebook-layout{background-color");
        plain.api.destroy();
    });

    test("tables and examples are choices, buttons and panels", async () =>
    {
        const { api } = load({
            theme: await travel("vincent"),
            tables: { cards: { icons: { sheet: "cards.webp" }, data: { one: { heading: "One", desc: "Draw." } } } },
            examples: { turn: { buttonText: "Show", callback: async () => {} } },
        });
        await library.themeReady();
        api.destroy();
        const again = load({ theme: await travel("vincent") });
        const table = document.createElement("div");
        table.innerHTML = '<div class="rulebook-table-entry"></div><div class="rulebook-table-detail"></div><div class="rulebook-example-ui"><button></button></div>';
        again.article.appendChild(table);
        await again.api.setTheme(await travel("ravenwood"));
        for(const thing of ["choice", "panel", "button"]) { expect(table.querySelector(`[data-thing="${thing}"]`)).not.toBeNull(); }
        again.api.destroy();
    });

    test("a theme can be named, and sits in the themes folder", async () =>
    {
        const asked:string[] = [];
        const before = globalThis.fetch;
        globalThis.fetch = (async (path:any) =>
        {
            asked.push(String(path));
            return new Response("## colors\npaper => #101820\nink => #f4f4f4\n");
        }) as any;
        const { api } = load({ theme: "forest" });
        await library.themeReady();
        globalThis.fetch = before;
        expect(asked).toEqual(["themes/forest/forest.theme"]);
        expect(worn()).toContain("--theme-paper:#101820");
        api.destroy();
    });

    test("changing the theme live keeps the rules, and nothing is left behind", async () =>
    {
        const { article, api } = load({ theme: await travel("ravenwood") });
        await library.themeReady();
        const text = article.textContent;
        const first = article.querySelector(".rulebook-section");
        await api.setTheme(await travel("vincent"));
        expect(article.textContent).toBe(text);
        expect(article.querySelector(".rulebook-section")).toBe(first);
        expect(document.querySelectorAll("style[data-pq-theme-style]")).toHaveLength(1);
        await api.setTheme(false);
        expect(worn()).toBe("");
        expect(document.body.getAttributeNames().filter((one) => /^data-(pq|themed|wears|look)/.test(one))).toEqual([]);
        expect(marked()).toEqual([]);
        await api.setTheme(undefined);
        api.destroy();
        expect(worn()).toBe("");
        expect(document.body.hasAttribute("data-themed")).toBe(false);
    });
});

describe("the engine", () =>
{
    test("the vendored syntax and the built engine are up to date", async () =>
    {
        if(existsSync(VENDOR)) { expect(await (await import(VENDOR)).isInStep(ROOT)).toBe(true); }
        expect((engine as any).STAMP).toBe(stamp());
    });
});

describe("tables, trees and the theme", () =>
{
    test("a table without an icon sheet still builds", () =>
    {
        const { article, api } = load({ tables: { cards: { data: { one: { heading: "One", desc: "Draw." } } } } },
            "");
        expect(article.querySelector(".rulebook-section")).not.toBeNull();
        api.destroy();
        const made = library.convertRulesTableDictToHTML({ data: { one: { heading: "One", desc: "Draw." } } });
        expect(made.querySelectorAll(".rulebook-table-entry").length).toBe(1);
        expect(made.querySelector(".rulebook-table-icon")).toBeNull();
    });

    test("a tree inside a themed rulebook reads the theme through the site tokens", async () =>
    {
        const { api } = load({ theme: await travel("ravenwood") });
        await library.themeReady();
        const rule = worn().split("\n").find((line) => line.includes("--pq-page:var(--theme-paper)"))!;
        expect(rule).toContain(":not(.display-mode-contrast)");
        expect(rule).toContain(".pq-tree");
        for(const token of ["--pq-surface:", "--pq-text:", "--pq-primary:", "--pq-border:", "--pq-font-body:"])
        {
            expect(rule).toContain(token);
        }
        api.destroy();
    });

    test("the dark palette of the trees leaves a themed rulebook alone, and paper too", () =>
    {
        const css = readFileSync(join(ROOT, "src/theme/style.css"), "utf8").replaceAll("\r\n", "\n");
        const dark = ".display-mode-dark:not([data-themed]) .rulebook-aid-body .pq-tree";
        expect(css).toContain(dark);
        expect(css).not.toContain("\n.display-mode-dark .rulebook-aid-body .pq-tree");
        expect(css.slice(0, css.indexOf(dark)).trimEnd()).toEndWith("@media screen\n{");
    });
});

describe("a tree on paper with Print (Advanced)", () =>
{
    test("a tree from the panel is left out, a tree in the text keeps its drawing", async () =>
    {
        const { buildPrintSource } = await import("../src/toolbar");
        createDOM();
        const article = mountPoint('<h2>Play</h2><p>Go.</p><pq-rules-aid></pq-rules-aid><div data-rules-aid data-rulebook-inline>Start</div>');
        const all:any = { title: "Mice", tables: {}, rulesAid: { mount: ({ root }:{ root:HTMLElement }) => root.querySelectorAll("[data-rulebook-inline]").forEach((host) => { host.innerHTML = '<svg class="drawn"></svg>'; }) } };
        library.loadRulebookCallback(all);
        expect(article.querySelector(".rulebook-section")).not.toBeNull();
        const source = buildPrintSource(all);
        expect(source.querySelectorAll("pq-rules-aid, [data-rules-aid]").length).toBe(0);
        expect(source.querySelectorAll(".drawn").length).toBe(1);
        expect(source.textContent).not.toContain("Start");
        expect(article.querySelectorAll(".drawn").length).toBe(1);
        all._api.destroy();
    });
});

describe("a tree in the text follows the reader too", () =>
{
    test("dark and high contrast reach an inline tree", () =>
    {
        const css = readFileSync(join(ROOT, "src/theme/style.css"), "utf8").replaceAll("\r\n", "\n");
        for(const mode of [".display-mode-dark:not([data-themed])", ".display-mode-contrast"])
        {
            expect(css).toContain(`${mode} .pq-tree[data-rulebook-inline]`);
            expect(css).toContain(`${mode} [data-rulebook-inline] .pq-tree`);
        }
    });
});
