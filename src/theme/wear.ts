import type { RulebookParams } from "../rulebook";
import { dress, loadTheme, wearOn, type PlayTheme } from "./engine/dress-generated.js";
import type { RulebookTheme, Worn } from "./hook";

const MARKS:[string, string][] = [
    ["title", ".rulebook-title-name"],
    ["label", ".rulebook-title-label"],
    ["panel", ".rulebook-table-detail, .rulebook-example-content, .rulebook-settings, .rulebook-aid"],
    ["tip", "blockquote, .rulebook-shared-rule, .remark"],
    ["button", ".rulebook-example-ui button, .rulebook-toolbar button, .rulebook-aid-launch-button"],
    ["choice", ".rulebook-table-entry"],
    ["field", ".rulebook-toolbar-select select"],
    ["picture", ".rulebook-main img"],
    ["bar", ".rulebook-toolbar"],
];

const CHAPTERS = ".rulebook-section[data-nofold] > .rulebook-section-content > .rulebook-section > .rulebook-section-header";

const mark = (shell:HTMLElement, sectionColors:boolean) =>
{
    const marked:[Element, string][] = [];
    const set = (node:Element, name:string, value:string) =>
    {
        node.setAttribute(name, value);
        marked.push([node, name]);
    };

    for(const [thing, selector] of MARKS)
    {
        for(const node of Array.from(shell.querySelectorAll(selector))) { set(node, "data-thing", thing); }
    }

    if(sectionColors)
    {
        const chapters = Array.from(shell.querySelectorAll(CHAPTERS));
        chapters.forEach((header, at) =>
        {
            const heading = header.querySelector("h1, h2, h3, h4, h5, h6");
            if(heading) { set(heading, "data-mark", String(at % 8 + 1)); }
        });
    }

    const name = shell.querySelector(".rulebook-title-name");
    const line = document.createElement("div");
    line.className = "rulebook-theme-line";
    line.setAttribute("data-thing", "line");
    name?.after(line);

    return () =>
    {
        line.remove();
        for(const [node, attribute] of marked) { node.removeAttribute(attribute); }
    };
};

const fetchText = async (path:string) =>
{
    try
    {
        const response = await fetch(path);
        return response.ok ? await response.text() : null;
    }
    catch { return null; }
};

const sheet = (home:HTMLElement) => (href:string) =>
{
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    home.appendChild(link);
    return () => link.remove();
};

const put = (params:RulebookParams, theme:PlayTheme|null) =>
{
    let sheets:string[] = [];
    const inside = params.contained ? params._shell : null;
    const before = new Set(Array.from(document.head.children));
    const off = wearOn(inside ?? document.body, inside ? ".rulebook-shell" : "body", (selector) =>
    {
        const dressed = dress(theme?.source ?? null, theme?.url ?? ((path) => path), selector);
        sheets = [...dressed.sheets];
        return dressed;
    });
    // The engine puts its style in <head>; a contained rulebook takes it into its own box.
    if(inside) { for(const node of Array.from(document.head.children)) { if(!before.has(node)) { inside.appendChild(node); } } }
    const unmark = params._shell ? mark(params._shell, params.sectionColors !== false) : () => {};
    const unlink = sheets.map(sheet(inside ?? document.head));
    return () =>
    {
        for(const remove of [off, unmark, ...unlink]) { remove(); }
    };
};

export const wearRulebook = (params:RulebookParams, theme:RulebookTheme|null) : Worn =>
{
    let off:(() => void)|null = null;
    let gone = false;
    const take = () =>
    {
        gone = true;
        off?.();
    };

    if(typeof theme !== "string")
    {
        off = put(params, theme);
        return { ready: Promise.resolve(), off: take };
    }

    const ready = loadTheme(theme, "", fetchText).then((found) =>
    {
        if(gone) { return; }
        if(!found) { console.warn(`[Rulebook] No theme "${theme}"; the rulebook wears the neutral theme.`); }
        off = put(params, found);
    });
    return { ready, off: take };
};
