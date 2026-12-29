import type { RulebookAPI } from "../api";
import type { RulebookParams } from "../rulebook";
import type { RulesAidMounter, RulesAidOptions } from "./types";

const RULES_AID_HOST_SELECTOR = "pq-rules-aid, [data-rules-aid]";
const RULES_AID_INLINE_ATTRIBUTE = "data-rulebook-inline";

// A tree is mounted by @pandaqi/pq-rules-aid. The package imports the adapter entry for the page and
// registers it here once; the core rulebook then keeps its zero-dependency build, while a page that
// asks for the rules-aid build gets the full experience with no extra wiring.
let registeredMounter:RulesAidMounter | null = null;

export const registerRulesAidMounter = (mounter:RulesAidMounter | null | undefined) =>
{
    registeredMounter = mounter ?? null;
    return registeredMounter;
};

const DEFAULT_LABEL = "Open Rules Aid";
const DEFAULT_HINT = "Not sure what to do? Follow the decision tree.";
const DEFAULT_PANEL_TITLE = "Rules Aid";
const DEFAULT_CLOSE_LABEL = "Close rules aid";

const BRANCH_ICON = `<svg class="rulebook-aid-launch-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 4v5a3 3 0 0 0 3 3h8a3 3 0 0 1 3 3v5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="5" cy="4" r="2" fill="currentColor"/><circle cx="19" cy="20" r="2" fill="currentColor"/><circle cx="5" cy="20" r="2" fill="currentColor"/><path d="M5 12v8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;

let panelCounter = 0;

const isInlineHost = (host:HTMLElement) =>
    host.hasAttribute(RULES_AID_INLINE_ATTRIBUTE) || !!host.closest(`[${RULES_AID_INLINE_ATTRIBUTE}]`);

const treeHosts = (root:HTMLElement) => Array.from(root.querySelectorAll(RULES_AID_HOST_SELECTOR)) as HTMLElement[];

export const stillTreesForPrint = (source:HTMLElement, live?:HTMLElement) =>
{
    const drawn = live ? treeHosts(live).filter(isInlineHost) : [];
    let next = 0;
    for(const host of treeHosts(source))
    {
        if(!isInlineHost(host)) { host.remove(); continue; }

        const from = drawn[next++] ?? host;
        const still = host.ownerDocument.createElement("div");
        still.className = from.className;
        for(const name of from.getAttributeNames().filter((one) => one.startsWith("data-theme"))) { still.setAttribute(name, from.getAttribute(name)!); }
        still.append(...Array.from(from.childNodes, (node) => node.cloneNode(true)));
        host.replaceWith(still);
    }
};

const requestFrame = (api:RulebookAPI, callback:() => void) =>
{
    const view = api.node.ownerDocument?.defaultView as any;
    if(view?.requestAnimationFrame) { view.requestAnimationFrame(callback); }
    else { setTimeout(callback, 0); }
};

// Focus a control without yanking the page back to it: closing the side panel while reading further
// down should keep the reader where they are. Older engines that ignore the option still focus.
const focusWithoutScroll = (el:HTMLElement) =>
{
    try { el.focus({ preventScroll: true }); }
    catch { el.focus?.(); }
};

// Builds the launch bar, the toolbar button, the side panel (wide screens) and the full-screen overlay
// (narrow screens), moves every tree host in the article into that panel, and mounts the trees the
// first time the panel opens. Returns a cleanup function for the rulebook's destroy/reset, or null
// when there is nothing to set up.
export const setupRulebookRulesAid = (params:RulebookParams, api:RulebookAPI) : (() => void) | null =>
{
    if(params.rulesAid === false) { return null; }

    const config:RulesAidOptions = (typeof params.rulesAid === "object" && params.rulesAid) ? params.rulesAid : {};
    const mounter = config.mount ?? registeredMounter;
    if(!mounter) { return null; }

    const hosts = Array.from(api.node.querySelectorAll(RULES_AID_HOST_SELECTOR)) as HTMLElement[];
    if(hosts.length === 0) { return null; }

    const inlineHosts = hosts.filter(isInlineHost);
    const panelHosts = hosts.filter((host) => !isInlineHost(host));

    const label = (config.label ?? DEFAULT_LABEL).trim() || DEFAULT_LABEL;
    const hint = config.hint ?? DEFAULT_HINT;
    const panelTitle = (config.panelTitle ?? DEFAULT_PANEL_TITLE).trim() || DEFAULT_PANEL_TITLE;
    const closeLabel = (config.closeLabel ?? DEFAULT_CLOSE_LABEL).trim() || DEFAULT_CLOSE_LABEL;
    const autoBind = config.autoBind !== false;
    const follow = config.follow !== false;
    const onError = (error:Error) => { console.error("[Rulebook] Could not mount the rules aid.", error); };

    let destroyed = false;
    const document = api.node.ownerDocument;
    const view = document.defaultView as any;
    const wideQuery = view?.matchMedia ? view.matchMedia("(min-width: 78em)") : null;
    const isWide = () => wideQuery ? wideQuery.matches : true;
    const body = document.body;
    const shell = api.shell;

    const mountInto = (root:HTMLElement) =>
    {
        try { mounter({ api, root, autoBind, follow, onError }); }
        catch(error) { onError(error instanceof Error ? error : new Error(String(error))); }
    };

    // Trees the author wants inline are mounted straight away and keep their place in the article.
    if(inlineHosts.length > 0) { mountInto(api.node); }

    if(panelHosts.length === 0) { return null; }

    const layout = shell.querySelector(".rulebook-layout") ?? shell;
    const panelID = "rulebook-aid-" + (++panelCounter);

    const launch = document.createElement("div");
    launch.className = "rulebook-aid-launch";

    const button = document.createElement("button");
    button.type = "button";
    button.className = "rulebook-aid-launch-button";
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", panelID);
    button.innerHTML = BRANCH_ICON;

    const buttonText = document.createElement("span");
    buttonText.className = "rulebook-aid-launch-text";
    const buttonLabel = document.createElement("span");
    buttonLabel.className = "rulebook-aid-launch-label";
    buttonLabel.textContent = label;
    buttonText.appendChild(buttonLabel);
    if(hint)
    {
        const buttonHint = document.createElement("span");
        buttonHint.className = "rulebook-aid-launch-hint";
        buttonHint.textContent = hint;
        buttonText.appendChild(buttonHint);
    }
    button.appendChild(buttonText);
    launch.appendChild(button);

    const panel = document.createElement("aside");
    panel.className = "rulebook-aid";
    panel.id = panelID;
    panel.setAttribute("aria-label", panelTitle);
    panel.hidden = true;

    const header = document.createElement("header");
    header.className = "rulebook-aid-header";

    const headingGroup = document.createElement("div");
    headingGroup.className = "rulebook-aid-heading";
    const heading = document.createElement("h2");
    heading.className = "rulebook-aid-title";
    heading.textContent = panelTitle;
    headingGroup.appendChild(heading);
    if(hint)
    {
        const panelHint = document.createElement("p");
        panelHint.className = "rulebook-aid-hint";
        panelHint.textContent = hint;
        headingGroup.appendChild(panelHint);
    }
    header.appendChild(headingGroup);

    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.className = "rulebook-aid-close";
    closeButton.setAttribute("aria-label", closeLabel);
    closeButton.title = closeLabel;
    closeButton.innerHTML = `<span aria-hidden="true">&times;</span>`;
    header.appendChild(closeButton);
    panel.appendChild(header);

    const panelBody = document.createElement("div");
    panelBody.className = "rulebook-aid-body";
    panel.appendChild(panelBody);

    // The trees live in the panel from now on. They stay unmounted until the reader opens it.
    for(const host of panelHosts) { panelBody.appendChild(host); }

    // The launch bar is the first row of the content column, so it has the same width as the section
    // headings below it and reads as part of the rules, not as a banner pushing them down.
    api.node.insertBefore(launch, api.node.firstChild);
    layout.appendChild(panel);

    // A second way in: a compact button in the toolbar's always-visible row. It toggles the panel.
    const toolbarPrimary = api.toolbar?.querySelector(".rulebook-toolbar-primary") as HTMLElement | null;
    let toolbarButton:HTMLButtonElement | null = null;
    if(toolbarPrimary)
    {
        toolbarButton = document.createElement("button");
        toolbarButton.type = "button";
        toolbarButton.className = "rulebook-aid-toolbar-button";
        toolbarButton.textContent = panelTitle;
        toolbarButton.setAttribute("aria-expanded", "false");
        toolbarButton.setAttribute("aria-controls", panelID);

        const fontControls = toolbarPrimary.querySelector(".rulebook-font-controls");
        if(fontControls?.parentElement === toolbarPrimary) { fontControls.insertAdjacentElement("afterend", toolbarButton); }
        else { toolbarPrimary.insertBefore(toolbarButton, toolbarPrimary.firstChild); }
    }

    shell.dataset.rulesAid = "present";

    let isOpen = false;
    let mounted = false;
    let overlayOpen = false;

    // Narrow screens get a modal overlay (page scroll locked, dialog semantics), wide screens a side
    // column. Re-applied whenever the viewport crosses the breakpoint while the panel is open.
    const applyMode = () =>
    {
        overlayOpen = !isWide();
        if(overlayOpen)
        {
            body.classList.add("rulebook-aid-locked");
            panel.setAttribute("role", "dialog");
            panel.setAttribute("aria-modal", "true");
        }
        else
        {
            body.classList.remove("rulebook-aid-locked");
            panel.removeAttribute("role");
            panel.removeAttribute("aria-modal");
        }
    };

    const onModeChange = () => { if(isOpen && !destroyed) { applyMode(); } };

    const listenToMode = (listen:boolean) =>
    {
        if(!wideQuery) { return; }
        if(listen)
        {
            if(typeof wideQuery.addEventListener === "function") { wideQuery.addEventListener("change", onModeChange); }
            else if(typeof wideQuery.addListener === "function") { wideQuery.addListener(onModeChange); }
        }
        else
        {
            if(typeof wideQuery.removeEventListener === "function") { wideQuery.removeEventListener("change", onModeChange); }
            else if(typeof wideQuery.removeListener === "function") { wideQuery.removeListener(onModeChange); }
        }
    };

    const open = () =>
    {
        if(isOpen || destroyed) { return; }
        isOpen = true;

        panel.hidden = false;
        launch.hidden = true;
        button.setAttribute("aria-expanded", "true");
        toolbarButton?.setAttribute("aria-expanded", "true");
        shell.dataset.rulesAid = "open";
        applyMode();
        listenToMode(true);

        if(!mounted)
        {
            mounted = true;
            requestFrame(api, () =>
            {
                if(destroyed) { return; }
                mountInto(panelBody);
            });
        }

        // The launch button goes away while the panel is open, so put focus on the panel's first
        // control: the close button. Tab then walks the tree controls, Escape closes.
        requestFrame(api, () => { if(!destroyed && isOpen) { focusWithoutScroll(closeButton); } });
    };

    const close = (returnFocus = true) =>
    {
        if(!isOpen) { return; }
        isOpen = false;
        overlayOpen = false;
        listenToMode(false);
        panel.hidden = true;
        launch.hidden = false;
        button.setAttribute("aria-expanded", "false");
        toolbarButton?.setAttribute("aria-expanded", "false");
        shell.dataset.rulesAid = "present";
        body.classList.remove("rulebook-aid-locked");
        panel.removeAttribute("role");
        panel.removeAttribute("aria-modal");

        if(returnFocus && !destroyed) { focusWithoutScroll(button); }
    };

    // While the overlay covers the page, Tab stays inside the panel. On wide screens the panel is a
    // regular column and normal page tab order applies.
    const getFocusable = () =>
    {
        const nodes = Array.from(panel.querySelectorAll<HTMLElement>("button, [href], input, select, textarea, [tabindex]"));
        return nodes.filter((el) =>
        {
            if(el.hasAttribute("disabled")) { return false; }
            if(el.getAttribute("tabindex") === "-1") { return false; }
            if((el as HTMLInputElement).type === "hidden") { return false; }
            if(el.closest("[hidden]")) { return false; }
            return true;
        });
    };

    const onKeydown = (event:KeyboardEvent) =>
    {
        if(event.key === "Escape" && isOpen) { close(); return; }
        if(event.key !== "Tab" || !isOpen || !overlayOpen) { return; }

        const focusables = getFocusable();
        if(focusables.length === 0) { event.preventDefault(); return; }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        const inside = !!active && panel.contains(active);

        if(event.shiftKey)
        {
            if(active === first || !inside) { event.preventDefault(); focusWithoutScroll(last); }
        }
        else if(active === last || !inside)
        {
            event.preventDefault();
            focusWithoutScroll(first);
        }
    };

    button.addEventListener("click", () => { if(isOpen) { close(false); } else { open(); } });
    toolbarButton?.addEventListener("click", () => { if(isOpen) { close(false); } else { open(); } });
    closeButton.addEventListener("click", () => { close(); });
    document.addEventListener("keydown", onKeydown);

    return () =>
    {
        destroyed = true;
        isOpen = false;
        listenToMode(false);
        document.removeEventListener("keydown", onKeydown);
        body.classList.remove("rulebook-aid-locked");
    };
};
