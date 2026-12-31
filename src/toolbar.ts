import { uniqueID } from "./unique";
import { stillTreesForPrint } from "./rules-aid/ui";
import { printPaged } from "@pandaqi/pq-webprint/paginate";
import { type RulebookParams } from "./rulebook";
import { DEFAULT_SECTION_CONTENT_CLASS, DEFAULT_SECTION_HEADER_CLASS, getAllSections, getSectionAsFlatHTML, RulebookSection, unfoldAllSectionsAbove } from "./sections";
import { toggleTablesExpanded } from "./tables";
import { cloneRulebookTOCForPrint, setTOCEnabled, setTOCInPrint } from "./toc";

export const isLocalFile = () =>
{
    return window.location.protocol == "file:";
}

export const toggleSectionFold = (node:HTMLElement, folded = true) =>
{
    if(node.dataset.nofold) { return; }

    const header = node.getElementsByClassName(DEFAULT_SECTION_HEADER_CLASS)[0] as HTMLElement;
    const content = node.getElementsByClassName(DEFAULT_SECTION_CONTENT_CLASS)[0] as HTMLElement;
    if(!header || !content) { return; }

    content.style.display = folded ? "none" : "block";
    header.dataset.folded = folded ? "true" : "false";
    header.setAttribute("aria-expanded", String(!folded));

    const arrow = header.getElementsByClassName("rulebook-section-arrow")[0] as HTMLElement;
    if(arrow) { arrow.innerHTML = folded ? "&darr;" : "&uarr;"; }
}

export const foldAll = (node:HTMLElement) =>
{
    const sections = getAllSections(node);
    for(const section of sections)
    {
        toggleSectionFold(section, true);
    }
}

export const unfoldAll = (node:HTMLElement) =>
{
    const sections = getAllSections(node);
    for(const section of sections)
    {
        toggleSectionFold(section, false);
    }
}

const showToast = (params:RulebookParams, message:string, isError = false) =>
{
    const shell = params._shell;
    if(!shell) { return; }

    let toast = shell.querySelector(".rulebook-toast") as HTMLElement | null;
    if(!toast)
    {
        toast = document.createElement("div");
        toast.className = "rulebook-toast";
        toast.setAttribute("role", "status");
        shell.appendChild(toast);
    }

    toast.textContent = message;
    toast.classList.toggle("rulebook-toast-error", isError);
    toast.classList.add("rulebook-toast-visible");

    const timer = (toast as any)._rulebookToastTimer;
    if(timer) { window.clearTimeout(timer); }
    (toast as any)._rulebookToastTimer = window.setTimeout(() =>
    {
        toast?.classList.remove("rulebook-toast-visible");
    }, isError ? 8000 : 4000);
}

export const makeImagesClickable = (node:HTMLElement) =>
{
    const closeOverlay = () =>
    {
        const overlay = document.querySelector(".rulebook-image-overlay") as HTMLElement | null;
        if(overlay) { overlay.style.display = "none"; }
    };

    let overlay = document.querySelector(".rulebook-image-overlay") as HTMLElement | null;
    if(!overlay)
    {
        overlay = document.createElement("aside");
        document.body.appendChild(overlay);
        overlay.classList.add("rulebook-image-overlay");
        overlay.setAttribute("role", "dialog");
        overlay.setAttribute("aria-label", "Enlarged image");

        const overlayNode = document.createElement("img");
        overlay.appendChild(overlayNode);

        const overlayHint = document.createElement("span");
        overlayHint.className = "rulebook-image-overlay-hint";
        overlayHint.textContent = "Click anywhere to close";
        overlay.appendChild(overlayHint);

        overlay.addEventListener("click", closeOverlay);
        document.addEventListener("keydown", (ev) =>
        {
            if(ev.key === "Escape") { closeOverlay(); }
        });
    }

    const overlayNode = overlay.getElementsByTagName("img")[0] as HTMLImageElement;
    const images = Array.from(node.getElementsByTagName("img")) as HTMLImageElement[];
    for(const image of images)
    {
        // A linked or button-wrapped image already has an action; do not stack a second one on it.
        if(image.closest("a, button")) { continue; }

        image.classList.add("rulebook-zoomable");
        const hint = "Click to enlarge";
        image.title = image.title ? `${image.title}—${hint}` : hint;

        const openImage = () =>
        {
            overlay.style.display = 'flex';
            overlayNode.style.width = "auto";
            overlayNode.style.height = "auto";
            overlayNode.style.maxWidth = "100%";
            overlayNode.style.maxHeight = "100%";
            overlayNode.src = image.src;
            overlayNode.alt = image.alt ? `Enlarged image: ${image.alt}` : "Enlarged image";
            overlayNode.title = "Click anywhere to close";
        };

        image.addEventListener("click", openImage);

        image.setAttribute("role", "button");
        image.setAttribute("tabindex", "0");
        image.setAttribute("aria-label", image.alt ? `Enlarge image: ${image.alt}` : "Enlarge image");
        image.addEventListener("keydown", (ev) =>
        {
            if(ev.key !== "Enter" && ev.key !== " ") { return; }
            ev.preventDefault();
            openImage();
        });
    }
}

export const makeInternalAnchorsWork = (node:HTMLElement) =>
{
    const innerAnchors : HTMLAnchorElement[] = Array.from(node.querySelectorAll('a[href^="#"]'));
    for(const anchor of innerAnchors)
    {
        anchor.addEventListener("click", (ev) => 
        {
            const href = anchor.getAttribute('href');
            if(!href || href.length <= 1) { return; }

            let target: HTMLElement | null = null;
            try { target = document.querySelector(href) as HTMLElement; }
            catch(error) { target = document.getElementById(href.slice(1)); }
            if(!target) { return; }

            ev.preventDefault();
            unfoldAllSectionsAbove(target);
            setTimeout(() => { target?.scrollIntoView({ behavior: 'smooth', block: "start" }); }, 300);
        })
    }
}

export const createProgressBar = (params:RulebookParams, standalone = false) : HTMLElement =>
{
    const progress = document.createElement("div");
    progress.className = "rulebook-progress";
    if(standalone) { progress.classList.add("rulebook-progress-standalone"); }
    progress.setAttribute("aria-hidden", "true");

    const bar = document.createElement("div");
    bar.className = "rulebook-progress-bar";
    progress.appendChild(bar);

    params._progressBar = bar;
    return progress;
}

export const printBrowserRulebook = (params:RulebookParams, node:HTMLElement) =>
{
    // Everything a print needs to show is present in the live document; folding is the only thing that
    // could hide it.
    unfoldAll(node);
    setTOCInPrint(params, params.tocInPrint === true);
    window.print();
}

export const buildPrintSource = (params:RulebookParams) : HTMLElement =>
{
    const source = document.createElement("div");
    source.className = "rulebook-print-source";
    // Read by the print stylesheet's string-set for the running header.
    source.dataset.rulebookTitle = (params.title ?? "").trim();

    const title = params._titleNode?.cloneNode(true) as HTMLElement | null;
    if(title && params.showTitle !== false) { source.appendChild(title); }

    if(params.tocInPrint)
    {
        const toc = cloneRulebookTOCForPrint(params._toc ?? null);
        if(toc) { source.appendChild(toc); }
    }

    source.appendChild(getSectionAsFlatHTML(params._sectionRoot, params));
    stillTreesForPrint(source, params._shell);
    return source;
}

const describeError = (error:any) => String(error?.message ?? error ?? "unknown error");

export const printAdvancedRulebook = async (params:RulebookParams, node:HTMLElement) : Promise<boolean> =>
{
    if(params._printing) { return false; }
    if(!params._sectionRoot) { return false; }
    params._printing = true;

    try
    {
        showToast(params, "Preparing the advanced print preview…");

        const source = buildPrintSource(params);
        // pq-webprint collects the page's stylesheets (including @page rules and string-set), waits for
        // fonts and images, paginates synchronously (works in hidden tabs), prints and cleans up. Isolation
        // "both" hides the live rulebook on screen while the preview exists and in print.
        await printPaged({
            content: source,
            isolate: "both",
            onReady: (paged) =>
            {
                if(paged.pageCount <= 0) { throw new Error("Paginated output had zero pages."); }
            },
            onAfterPrint: () => { params._printing = false; },
        });
        return true;
    }
    catch(error)
    {
        params._printing = false;
        console.error("[Rulebook] Advanced print failed", error);
        showToast(params, "Advanced print failed: " + describeError(error), true);
        return false;
    }
}

export const createToolbar = (params:RulebookParams, node:HTMLElement) : HTMLElement =>
{
    const toolbar = document.createElement("header");
    toolbar.classList.add("rulebook-toolbar");
    toolbar.dataset.menu = "closed";

    const inner = document.createElement("div");
    inner.classList.add("rulebook-toolbar-inner");
    toolbar.appendChild(inner);

    const menuID = uniqueID("rulebook-menu");

    const menuButton = document.createElement("button");
    menuButton.type = "button";
    menuButton.classList.add("rulebook-menu-toggle");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-controls", menuID);
    menuButton.innerHTML = `<span class="rulebook-menu-bars" aria-hidden="true"></span><span>Menu</span>`;
    inner.appendChild(menuButton);

    const actions = document.createElement("div");
    actions.classList.add("rulebook-toolbar-actions");
    actions.id = menuID;
    inner.appendChild(actions);

    const primary = document.createElement("div");
    primary.classList.add("rulebook-toolbar-row", "rulebook-toolbar-primary");
    actions.appendChild(primary);

    const advanced = document.createElement("div");
    advanced.classList.add("rulebook-toolbar-row", "rulebook-toolbar-advanced");
    advanced.id = menuID + "-advanced";
    advanced.hidden = true;
    actions.appendChild(advanced);

    menuButton.addEventListener("click", () =>
    {
        const open = toolbar.dataset.menu !== "open";
        toolbar.dataset.menu = open ? "open" : "closed";
        menuButton.setAttribute("aria-expanded", String(open));
    });

    const addButton = (target:HTMLElement, label:string, title:string, onClick:() => void) : HTMLButtonElement =>
    {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;
        button.title = title;
        button.addEventListener("click", onClick);
        target.appendChild(button);
        return button;
    }

    const fontGroup = document.createElement("div");
    fontGroup.className = "rulebook-font-controls";
    fontGroup.setAttribute("role", "group");
    fontGroup.setAttribute("aria-label", "Text size");
    primary.appendChild(fontGroup);

    const fontValue = document.createElement("span");
    fontValue.className = "rulebook-font-controls-value";
    fontValue.setAttribute("aria-live", "polite");

    const MIN_FONT_SCALE = 0.8;
    const MAX_FONT_SCALE = 1.5;
    const FONT_SCALE_STEP = 0.1;
    params._fontScale = Math.min(MAX_FONT_SCALE, Math.max(MIN_FONT_SCALE, params._fontScale ?? 1));

    const applyFontScale = () =>
    {
        const scale = params._fontScale;
        if(params.contained) { params._shell?.style.setProperty("--rb-font-scale", String(scale)); }
        else
        {
            document.documentElement.style.setProperty("--rb-font-scale", String(scale));
            document.body.style.setProperty("--rb-font-scale", String(scale));
        }
        fontValue.textContent = Math.round(scale * 100) + "%";
        buttonFontSmall.disabled = scale <= MIN_FONT_SCALE;
        buttonFontLarge.disabled = scale >= MAX_FONT_SCALE;
    };

    const changeFontScale = (delta:number) =>
    {
        params._fontScale = Math.round((params._fontScale + delta) * 100) / 100;
        params._fontScale = Math.min(MAX_FONT_SCALE, Math.max(MIN_FONT_SCALE, params._fontScale));
        applyFontScale();
    };

    const buttonFontSmall = addButton(fontGroup, "A−", "Decrease text size.", () => { changeFontScale(-FONT_SCALE_STEP); });
    const buttonFontLarge = addButton(fontGroup, "A+", "Increase text size.", () => { changeFontScale(FONT_SCALE_STEP); });
    fontGroup.insertBefore(fontValue, buttonFontLarge);
    applyFontScale();

    addButton(primary, "Print (Browser)", "Less advanced features (e.g. no page numbers), also less likely to make mistakes/crash.", () =>
    {
        printBrowserRulebook(params, node);
    });

    const buttonAdvanced = addButton(primary, "More", "Show advanced settings and printing options.", () =>
    {
        const open = advanced.hidden;
        advanced.hidden = !open;
        buttonAdvanced.textContent = open ? "Less" : "More";
        buttonAdvanced.setAttribute("aria-expanded", String(open));
    });
    buttonAdvanced.classList.add("rulebook-advanced-toggle");
    buttonAdvanced.setAttribute("aria-expanded", "false");
    buttonAdvanced.setAttribute("aria-controls", advanced.id);

    const buttonPrintPaged = addButton(advanced, "Print (Advanced)", "More correct and pretty (running headers, page numbers), but can completely crash on specific devices/browsers/sizes.", async () =>
    {
        buttonPrintPaged.disabled = true;
        try { await printAdvancedRulebook(params, node); }
        finally { buttonPrintPaged.disabled = false; }
    });

    addButton(advanced, "Fold All", "Fold every rulebook section.", () => { foldAll(node); });
    addButton(advanced, "Unfold All", "Open every rulebook section.", () => { unfoldAll(node); });

    let tablesExpanded = false;
    const buttonTables = addButton(advanced, "Expand Tables", "Show every table entry with its description, instead of compact cards.", () =>
    {
        tablesExpanded = toggleTablesExpanded(node, !tablesExpanded);
        buttonTables.textContent = tablesExpanded ? "Compact Tables" : "Expand Tables";
        buttonTables.setAttribute("aria-pressed", String(tablesExpanded));
    });
    buttonTables.setAttribute("aria-pressed", "false");

    let curMode: "light"|"dark"|"contrast" = params._displayMode ?? "light";
    let buttonDisplayMode: HTMLButtonElement | null = null;
    let buttonContrast: HTMLButtonElement | null = null;

    const syncDisplayLabels = () =>
    {
        if(buttonDisplayMode) { buttonDisplayMode.textContent = curMode === "dark" ? "Light Mode" : "Dark Mode"; }
        if(buttonContrast) { buttonContrast.textContent = curMode === "contrast" ? "Normal Contrast" : "High Contrast"; }
    };

    const setDisplayMode = (mode: "light"|"dark"|"contrast") =>
    {
        curMode = mode;
        params._displayMode = mode;
        const root = params.contained ? params._shell : document.body;
        root?.classList.remove("display-mode-light", "display-mode-dark", "display-mode-contrast");
        root?.classList.add(`display-mode-${ mode }`);
        syncDisplayLabels();
    };

    buttonDisplayMode = addButton(advanced, "Dark Mode", "Switch between the light and dark rulebook theme.", () =>
    {
        setDisplayMode(curMode === "dark" ? "light" : "dark");
    });
    buttonContrast = addButton(advanced, "High Contrast", "Switch to a high-contrast light-on-black theme.", () =>
    {
        setDisplayMode(curMode === "contrast" ? "light" : "contrast");
    });
    buttonDisplayMode.setAttribute("data-setting", "display");
    buttonContrast.setAttribute("data-setting", "display");
    setDisplayMode(curMode);

    const checkLabel = document.createElement("label");
    checkLabel.className = "rulebook-toolbar-check";
    checkLabel.title = "Show the table of contents on screen and in print.";

    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = params.toc !== false;
    check.addEventListener("change", () =>
    {
        setTOCEnabled(params, check.checked);
        setTOCInPrint(params, check.checked);
    });

    checkLabel.appendChild(check);
    checkLabel.appendChild(document.createTextNode("Table of contents"));
    advanced.appendChild(checkLabel);

    const PRINT_MARGINS: Record<string, string> = {
        compact: "12mm 11mm 14mm",
        normal: "16mm 15mm 18mm",
        roomy: "24mm 22mm 26mm",
    };
    const initialMargins = params._printMargins && PRINT_MARGINS[params._printMargins] ? params._printMargins : "normal";
    params._printMargins = initialMargins as "compact"|"normal"|"roomy";

    const applyPrintMargins = (mode:string) =>
    {
        params._printMargins = mode as "compact"|"normal"|"roomy";
        let style = document.head.querySelector("style[data-rulebook-print-margins]") as HTMLStyleElement | null;
        // Normal is the stylesheet default. Leaving the override out preserves a custom stylesheet's
        // own @page margins until the reader explicitly chooses another preset.
        if(mode === "normal") { style?.remove(); return; }
        if(!style)
        {
            style = document.createElement("style");
            style.setAttribute("data-rulebook-print-margins", "true");
        }
        style.textContent = `@page { margin: ${PRINT_MARGINS[mode]}; }`;
        // Keep this after the rulebook's own @page rule: equal-specificity page rules follow source order.
        document.head.appendChild(style);
    };

    const marginLabel = document.createElement("label");
    marginLabel.className = "rulebook-toolbar-select";
    marginLabel.title = "Choose how much white space surrounds the printed page.";
    marginLabel.appendChild(document.createTextNode("Print margins"));

    const marginSelect = document.createElement("select");
    for(const [value, label] of [["compact", "Compact"], ["normal", "Normal"], ["roomy", "Roomy"]])
    {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = label;
        marginSelect.appendChild(option);
    }
    marginSelect.value = initialMargins;
    marginSelect.addEventListener("change", () =>
    {
        applyPrintMargins(marginSelect.value);
    });
    marginLabel.appendChild(marginSelect);
    advanced.appendChild(marginLabel);
    applyPrintMargins(initialMargins);
    // The default stylesheet is added after the toolbar is built, so re-append the page rule once the
    // whole rulebook has finished loading.
    window.setTimeout(() => { applyPrintMargins(params._printMargins ?? "normal"); }, 0);

    const hasInteractiveExamples = Object.keys(params.examples ?? {}).length > 0;
    if(isLocalFile() && hasInteractiveExamples)
    {
        const cont = document.createElement("div");
        cont.classList.add("rulebook-toolbar-upload");
        advanced.appendChild(cont);

        const inputAssets = document.createElement("input");
        cont.appendChild(inputAssets)
        inputAssets.type = "file";
        inputAssets.multiple = true;

        const buttonAssets = document.createElement("button");
        buttonAssets.type = "button";
        cont.appendChild(buttonAssets);
        buttonAssets.innerHTML = "Upload";
        buttonAssets.title = "Select all files in the assets folder and upload them to make interactive examples work";
        buttonAssets.addEventListener("click", (ev) => {
            // @TOD: it's ugly, but it's the only way until I rewrite the interactive example code
            // @ts-ignore
            window.pqRulebookCustomResources = inputAssets.files;
        });
    }

    toolbar.appendChild(createProgressBar(params));
    return toolbar;
}
