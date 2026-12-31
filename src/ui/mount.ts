/** One call to put a rulebook on a page, the same way as every other pq tool. It stays in its own box. */
import { check, readWork } from "../core/describe";
import { loadRulebookCallback, type RulebookParams } from "../rulebook";

export interface SiteSettings
{
    lang: string | null;
    display: string | null;
    motion: string | null;
    sound: string | null;
}

export interface MountRequest extends Partial<SiteSettings>
{
    src?: string;
    text?: string;
    theme?: string;
    mode?: string;
    toolbar?: boolean;
    toc?: boolean;
    /** Anything else `loadRulebook` takes: examples, tables, icons. */
    config?: RulebookParams;
}

export interface Mounted
{
    on(event: "ready" | "error", listener: (detail: unknown) => void): () => void;
    update(next: Partial<MountRequest>): void;
    readonly settings: SiteSettings;
    destroy(): void;
}

export const SITE_SETTINGS = ["lang", "display", "motion", "sound"] as const;

const ALLOWED: Record<string, string[]> = { display: ["dark", "light", "high-contrast"], motion: ["full", "still"], sound: ["on", "off"] };

const passed = (given: object): SiteSettings => Object.fromEntries(SITE_SETTINGS.map((name) =>
{
    const value = (given as Record<string, unknown>)[name];
    const good = typeof value === "string" && value !== "" && (name === "lang" || ALLOWED[name]!.includes(value));
    return [name, good ? value : null];
})) as unknown as SiteSettings;

const MODES: Record<string, string> = { dark: "dark", light: "light", "high-contrast": "contrast" };

const dress = (shell: HTMLElement, settings: SiteSettings) =>
{
    if(settings.lang) { shell.lang = settings.lang; }
    if(settings.motion) { shell.dataset.motion = settings.motion; }
    else { delete shell.dataset.motion; }
    const switches = shell.querySelectorAll<HTMLElement>("[data-setting='display'], [data-fixed='display']");
    switches.forEach((button) =>
    {
        button.hidden = settings.display !== null;
        button.toggleAttribute("data-fixed", false);
        button.removeAttribute("data-setting");
        if(settings.display === null) { button.setAttribute("data-setting", "display"); }
        else { button.setAttribute("data-fixed", "display"); }
    });
    if(!settings.display) { return; }
    shell.classList.remove("display-mode-light", "display-mode-dark", "display-mode-contrast");
    shell.classList.add(`display-mode-${MODES[settings.display]}`);
};

export function mount(target: HTMLElement, request: MountRequest = {}) : Mounted
{
    const doc = target.ownerDocument;
    const host = doc.createElement("div");
    target.appendChild(host);
    let settings = passed(request);
    let theme = request.theme;
    let destroyed = false;
    let params: RulebookParams | null = null;
    const abort = new AbortController();
    const listeners = new Map<string, Set<(detail: unknown) => void>>();
    const emit = (name: string, detail: unknown) =>
    {
        if(destroyed) { return; }
        for(const listener of listeners.get(name) ?? []) { listener(detail); }
    };

    const fail = (message: string) =>
    {
        if(destroyed) { return; }
        const line = doc.createElement("p");
        line.setAttribute("role", "alert");
        line.textContent = message;
        host.replaceChildren(line);
        emit("error", { message });
    };

    const draw = (text: string) =>
    {
        const work = readWork(text);
        if(!work.body.trim()) { return fail("This rulebook has no rules."); }
        const article = doc.createElement("article");
        host.replaceChildren(article);
        params = {
            ...request.config,
            contained: true,
            container: article,
            text: work.body,
            title: work.title || undefined,
            titleHref: "",
            subtitle: work.settings.subtitle,
            theme: theme ?? (work.settings.theme || false),
            toolbar: request.toolbar ?? true,
            toc: request.toc ?? true,
        };
        loadRulebookCallback(params);
        if(!params._api) { return fail("This rulebook could not be shown."); }
        // Pictures are written next to the rulebook file, not next to the page.
        const base = request.src ? new URL(request.src, doc.baseURI) : null;
        if(base)
        {
            article.querySelectorAll("img").forEach((image) =>
            {
                const written = image.getAttribute("src");
                if(written && !/^(data:|https?:|\/)/.test(written)) { image.setAttribute("src", new URL(written, base).href); }
            });
        }
        dress(params._shell!, settings);
        emit("ready", { id: check(text).data.id });
    };

    const load = async () =>
    {
        if(request.text !== undefined) { return draw(request.text); }
        if(!request.src) { return fail("A rulebook needs src or text."); }
        const answer = await fetch(request.src, { signal: abort.signal });
        if(!answer.ok) { return fail(`Cannot read ${request.src} (${answer.status}).`); }
        draw(await answer.text());
    };

    // A turn later, so that whoever called mount can listen first.
    void Promise.resolve()
        .then(() => (destroyed ? undefined : load()))
        .catch((error) => fail(error instanceof Error ? error.message : String(error)));

    return {
        on(event, listener)
        {
            const set = listeners.get(event) ?? new Set();
            listeners.set(event, set.add(listener));
            return () => void set.delete(listener);
        },
        update(next)
        {
            if(destroyed) { return; }
            const changed = Object.fromEntries(SITE_SETTINGS.filter((name) => name in next).map((name) => [name, next[name]]));
            settings = passed({ ...settings, ...changed });
            if(params?._shell) { dress(params._shell, settings); }
            if(next.theme !== undefined && next.theme !== theme)
            {
                theme = next.theme;
                void params?._api?.setTheme(theme);
            }
        },
        get settings() { return { ...settings }; },
        destroy()
        {
            if(destroyed) { return; }
            destroyed = true;
            abort.abort();
            params?._api?.destroy();
            host.remove();
        },
    };
}
