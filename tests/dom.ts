// A small happy-dom harness for the unit tests: enough of a browser for the rulebook to build
// sections, controls and the rules-aid panel, with a matchMedia stub that follows a viewport width the
// test can change.
import { Window } from "happy-dom";

let viewportWidth = 1440;

type MediaQueryEntry = { media:string, listeners:Set<any>, lastMatches:boolean };
const mediaQueries = new Set<MediaQueryEntry>();

const toPixels = (value:string) =>
{
    const number = parseFloat(value);
    return value.trim().endsWith("em") ? number * 16 : number;
};

const evaluateQuery = (query:string) =>
{
    let matches = true;
    const min = /min-width:\s*([\d.]+(?:px|em))/.exec(query);
    const max = /max-width:\s*([\d.]+(?:px|em))/.exec(query);
    if(min) { matches = matches && viewportWidth >= toPixels(min[1]); }
    if(max) { matches = matches && viewportWidth <= toPixels(max[1]); }
    return matches;
};

export const setViewportWidth = (width:number) =>
{
    viewportWidth = width;

    // Like a real browser: every matchMedia() query whose result flips fires its change listeners.
    for(const entry of mediaQueries)
    {
        const matches = evaluateQuery(entry.media);
        if(matches === entry.lastMatches) { continue; }
        entry.lastMatches = matches;

        for(const listener of [...entry.listeners])
        {
            const event = { matches, media: entry.media };
            if(typeof listener === "function") { listener(event); }
            else if(listener?.handleEvent) { listener.handleEvent(event); }
        }
    }
};

export const createDOM = () =>
{
    const window = new Window({ url: "https://example.test/my-game/rules/" });

    const matchMedia = (query:string) =>
    {
        const listeners = new Set<any>();
        const entry:MediaQueryEntry = { media: query, listeners, lastMatches: evaluateQuery(query) };
        mediaQueries.add(entry);
        return {
            media: query,
            get matches() { return evaluateQuery(query); },
            onchange: null,
            addEventListener: (_type:string, listener:any) => { listeners.add(listener); },
            removeEventListener: (_type:string, listener:any) => { listeners.delete(listener); },
            addListener: (listener:any) => { listeners.add(listener); },
            removeListener: (listener:any) => { listeners.delete(listener); },
            dispatchEvent: () => false,
        };
    };

    window.matchMedia = matchMedia as any;
    (window as any).requestAnimationFrame = (callback:FrameRequestCallback) => setTimeout(() => callback(Date.now()), 0);
    (window as any).cancelAnimationFrame = (id:number) => clearTimeout(id);

    const globals:Record<string, unknown> = {
        window,
        document: window.document,
        navigator: window.navigator,
        HTMLElement: window.HTMLElement,
        HTMLButtonElement: window.HTMLButtonElement,
        Element: window.Element,
        Node: window.Node,
        customElements: window.customElements,
        MutationObserver: window.MutationObserver,
        DOMParser: window.DOMParser,
        KeyboardEvent: window.KeyboardEvent,
        MouseEvent: window.MouseEvent,
        getComputedStyle: window.getComputedStyle.bind(window),
        matchMedia,
        requestAnimationFrame: (window as any).requestAnimationFrame,
        cancelAnimationFrame: (window as any).cancelAnimationFrame,
    };

    for(const [name, value] of Object.entries(globals)) { (globalThis as any)[name] = value; }

    Object.defineProperty(window.document, "readyState", { value: "complete", configurable: true });
    viewportWidth = 1440;
    mediaQueries.clear();
    return window;
};

export const nextFrame = () => new Promise((resolve) => setTimeout(resolve, 30));

export const mountPoint = (content:string) =>
{
    document.body.innerHTML = "";
    document.body.className = "";
    const article = document.createElement("article");
    article.id = "rulebook-content";
    article.innerHTML = content;
    document.body.appendChild(article);
    return article;
};
