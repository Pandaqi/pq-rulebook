import type { RulebookParams } from "../rulebook";
import type { PlayTheme } from "./engine/dress-generated.js";

export type RulebookTheme = string | PlayTheme;

export interface Worn
{
    ready: Promise<void>,
    off: () => void
}

export type Themer = (params:RulebookParams, theme:RulebookTheme|null) => Worn;

let themer:Themer|null = null;
let latest:Promise<void> = Promise.resolve();

export const registerRulebookThemer = (value:Themer) => { themer = value; };

export const themeReady = () => latest;

const bringsOwnStyle = (params:RulebookParams) =>
{
    const given = [params.styles, params.stylesheet, params.cssVars, params.accent, params.fontBody, params.fontHeader];
    return given.some(Boolean) || Boolean(document.querySelector("link[data-rulebook-default-styles]"));
};

export const wantsTheme = (params:RulebookParams) =>
{
    if(!themer || params.theme === false) { return false; }
    return Boolean(params.theme) || !bringsOwnStyle(params);
};

export const undressRulebook = (params:RulebookParams) =>
{
    params._undress?.();
    params._undress = undefined;
};

export const dressRulebook = (params:RulebookParams) : Promise<void> =>
{
    undressRulebook(params);
    if(!themer && params.theme) { console.warn("[Rulebook] A theme needs `import \"@pandaqi/pq-rulebook/theme\"` on this entry."); }
    if(!wantsTheme(params)) { return latest = Promise.resolve(); }

    const worn = themer(params, params.theme || null);
    params._undress = worn.off;
    return latest = worn.ready;
};
