import { beforeAll, beforeEach, afterEach, describe, expect, test } from "bun:test";
import { createDOM, mountPoint, nextFrame, setViewportWidth } from "./dom";

let rulebook:typeof import("../src/rulebook");
let ui:typeof import("../src/rules-aid/ui");
let domWindow:any;

const TREE_CONTENT = `
## Setup

Place the board.

## Gameplay

Take one action per turn.

<pq-rules-aid src="/trees/turn.ruletree"></pq-rules-aid>

## Scoring

Most points wins.
`;

interface MountCall
{
    api:any;
    root:HTMLElement;
    autoBind?:boolean;
    follow?:boolean;
}

const makeMounter = () =>
{
    const calls:MountCall[] = [];
    const mount = (options:MountCall) => { calls.push(options); return []; };
    return { calls, mount };
};

beforeAll(async () =>
{
    domWindow = createDOM();
    rulebook = await import("../src/rulebook");
    ui = await import("../src/rules-aid/ui");
});

beforeEach(() =>
{
    setViewportWidth(1440);
    document.body.innerHTML = "";
    document.body.className = "";
    // Another test file in the same process may have imported the rules-aid entry.
    ui.registerRulesAidMounter(null);
});

afterEach(() =>
{
    document.body.className = "";
});

describe("rules aid in a rulebook", () =>
{
    test("without a tree host there is no button and no panel", () =>
    {
        mountPoint("## Setup\n\nPlace the board.\n\n## Gameplay\n\nTake a turn.");
        const { calls, mount } = makeMounter();
        rulebook.loadRulebook({ rulesAid: { mount } });

        expect(document.querySelector(".rulebook-aid-launch")).toBeNull();
        expect(document.querySelector(".rulebook-aid")).toBeNull();
        expect(document.querySelector(".rulebook-aid-toolbar-button")).toBeNull();
        expect(calls.length).toBe(0);
    });

    test("with a tree host and no mounter the tree stays in the article", () =>
    {
        mountPoint(TREE_CONTENT);
        rulebook.loadRulebook();

        expect(document.querySelector(".rulebook-aid-launch")).toBeNull();
        expect(document.querySelector(".rulebook-aid")).toBeNull();
        expect(document.querySelector("#rulebook-content pq-rules-aid")).not.toBeNull();
    });

    test("hoists the tree host into the side panel and shows a launch bar and a toolbar button", () =>
    {
        mountPoint(TREE_CONTENT);
        const { calls, mount } = makeMounter();
        rulebook.loadRulebook({ rulesAid: { mount } });

        const launch = document.querySelector(".rulebook-aid-launch") as HTMLElement;
        const button = document.querySelector(".rulebook-aid-launch-button") as HTMLButtonElement;
        const panel = document.querySelector(".rulebook-aid") as HTMLElement;
        const host = document.querySelector(".rulebook-aid-body pq-rules-aid") as HTMLElement;
        const toolbarButton = document.querySelector(".rulebook-toolbar-primary .rulebook-aid-toolbar-button") as HTMLButtonElement;

        expect(button).not.toBeNull();
        expect(button.textContent).toContain("Open Rules Aid");
        expect(button.getAttribute("aria-expanded")).toBe("false");
        expect(panel).not.toBeNull();
        expect(panel.hidden).toBe(true);
        expect(host).not.toBeNull();
        expect(document.querySelector("#rulebook-content pq-rules-aid")).toBeNull();
        // The launch bar sits at the top of the article in the content column, above the first section.
        expect(launch.parentElement).toBe(document.querySelector("#rulebook-content") as HTMLElement);
        expect(launch.nextElementSibling?.classList.contains("rulebook-section")).toBe(true);
        // The toolbar's always-visible row has a button with the panel title, in the primary row only.
        expect(toolbarButton).not.toBeNull();
        expect(toolbarButton.textContent).toBe("Rules Aid");
        expect(toolbarButton.getAttribute("aria-expanded")).toBe("false");
        expect(toolbarButton.getAttribute("aria-controls")).toBe(panel.id);
        expect(document.querySelector(".rulebook-toolbar-advanced .rulebook-aid-toolbar-button")).toBeNull();
        expect(calls.length).toBe(0);
    });

    test("the toolbar button opens and closes the panel", async () =>
    {
        mountPoint(TREE_CONTENT);
        const { calls, mount } = makeMounter();
        rulebook.loadRulebook({ rulesAid: { mount } });

        const toolbarButton = document.querySelector(".rulebook-aid-toolbar-button") as HTMLButtonElement;
        const panel = document.querySelector(".rulebook-aid") as HTMLElement;
        const launch = document.querySelector(".rulebook-aid-launch") as HTMLElement;

        toolbarButton.click();
        await nextFrame();
        expect(panel.hidden).toBe(false);
        expect(toolbarButton.getAttribute("aria-expanded")).toBe("true");
        expect(launch.hidden).toBe(true);
        expect(calls.length).toBe(1);

        toolbarButton.focus();
        toolbarButton.click();
        expect(panel.hidden).toBe(true);
        expect(toolbarButton.getAttribute("aria-expanded")).toBe("false");
        expect(launch.hidden).toBe(false);
        expect(document.activeElement).toBe(toolbarButton);
    });

    test("opening mounts the tree once, and closing lets the reader go back", async () =>
    {
        mountPoint(TREE_CONTENT);
        const { calls, mount } = makeMounter();
        rulebook.loadRulebook({ rulesAid: { mount } });

        const shell = document.querySelector(".rulebook-shell") as HTMLElement;
        const button = document.querySelector(".rulebook-aid-launch-button") as HTMLButtonElement;
        const panel = document.querySelector(".rulebook-aid") as HTMLElement;

        button.click();
        await nextFrame();

        expect(panel.hidden).toBe(false);
        expect(button.getAttribute("aria-expanded")).toBe("true");
        expect(shell.dataset.rulesAid).toBe("open");
        expect(calls.length).toBe(1);
        expect(calls[0].root).toBe(document.querySelector(".rulebook-aid-body") as HTMLElement);
        expect(calls[0].api).toBe((document.querySelector("#rulebook-content") as any).pqRulebook);
        expect(calls[0].autoBind).toBe(true);
        expect(calls[0].follow).toBe(true);

        const close = document.querySelector(".rulebook-aid-close") as HTMLButtonElement;
        close.click();

        expect(panel.hidden).toBe(true);
        expect(button.getAttribute("aria-expanded")).toBe("false");
        expect(shell.dataset.rulesAid).not.toBe("open");

        button.click();
        await nextFrame();
        expect(panel.hidden).toBe(false);
        expect(calls.length).toBe(1);
    });

    test("opening hides the launch button, moves focus into the panel and closing restores both", async () =>
    {
        mountPoint(TREE_CONTENT);
        const { mount } = makeMounter();
        rulebook.loadRulebook({ rulesAid: { mount } });

        const launch = document.querySelector(".rulebook-aid-launch") as HTMLElement;
        const button = document.querySelector(".rulebook-aid-launch-button") as HTMLButtonElement;
        const toolbarButton = document.querySelector(".rulebook-aid-toolbar-button") as HTMLButtonElement;
        const close = document.querySelector(".rulebook-aid-close") as HTMLButtonElement;

        expect(launch.hidden).toBe(false);
        button.focus();
        button.click();
        await nextFrame();

        expect(launch.hidden).toBe(true);
        expect(toolbarButton.getAttribute("aria-expanded")).toBe("true");
        expect(document.activeElement).toBe(close);

        close.click();
        expect(launch.hidden).toBe(false);
        expect(toolbarButton.getAttribute("aria-expanded")).toBe("false");
        expect(document.activeElement).toBe(button);
    });

    test("on a narrow screen Tab keeps focus inside the open overlay", async () =>
    {
        setViewportWidth(400);
        mountPoint(TREE_CONTENT);
        const mount = (options:MountCall) =>
        {
            const action = document.createElement("button");
            action.className = "test-tree-action";
            action.textContent = "Tree action";
            options.root.appendChild(action);
            return [];
        };
        rulebook.loadRulebook({ rulesAid: { mount } });

        const button = document.querySelector(".rulebook-aid-launch-button") as HTMLButtonElement;
        button.click();
        await nextFrame();

        const panel = document.querySelector(".rulebook-aid") as HTMLElement;
        const close = document.querySelector(".rulebook-aid-close") as HTMLButtonElement;
        const action = document.querySelector(".test-tree-action") as HTMLButtonElement;
        expect(document.activeElement).toBe(close);

        const back = new domWindow.KeyboardEvent("keydown", { key: "Tab", shiftKey: true, bubbles: true, cancelable: true });
        document.dispatchEvent(back);
        expect(back.defaultPrevented).toBe(true);
        expect(document.activeElement).toBe(action);

        const forward = new domWindow.KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true });
        document.dispatchEvent(forward);
        expect(forward.defaultPrevented).toBe(true);
        expect(panel.contains(document.activeElement)).toBe(true);
        expect(document.activeElement).toBe(close);
    });

    test("on a wide screen Tab is not trapped in the side panel", async () =>
    {
        mountPoint(TREE_CONTENT);
        const { mount } = makeMounter();
        rulebook.loadRulebook({ rulesAid: { mount } });

        const button = document.querySelector(".rulebook-aid-launch-button") as HTMLButtonElement;
        button.click();
        await nextFrame();

        const tab = new domWindow.KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true });
        document.dispatchEvent(tab);
        expect(tab.defaultPrevented).toBe(false);
    });

    test("Escape closes the open panel", async () =>
    {
        mountPoint(TREE_CONTENT);
        const { mount } = makeMounter();
        rulebook.loadRulebook({ rulesAid: { mount } });

        const button = document.querySelector(".rulebook-aid-launch-button") as HTMLButtonElement;
        const panel = document.querySelector(".rulebook-aid") as HTMLElement;

        button.click();
        await nextFrame();
        expect(panel.hidden).toBe(false);

        document.dispatchEvent(new domWindow.KeyboardEvent("keydown", { key: "Escape" }));
        expect(panel.hidden).toBe(true);
    });

    test("on a narrow screen the open panel locks the page behind the overlay", async () =>
    {
        setViewportWidth(400);
        mountPoint(TREE_CONTENT);
        const { mount } = makeMounter();
        rulebook.loadRulebook({ rulesAid: { mount } });

        const button = document.querySelector(".rulebook-aid-launch-button") as HTMLButtonElement;
        const panel = document.querySelector(".rulebook-aid") as HTMLElement;

        button.click();
        await nextFrame();

        expect(panel.hidden).toBe(false);
        expect(document.body.classList.contains("rulebook-aid-locked")).toBe(true);
        expect(panel.getAttribute("aria-modal")).toBe("true");

        (document.querySelector(".rulebook-aid-close") as HTMLButtonElement).click();
        expect(document.body.classList.contains("rulebook-aid-locked")).toBe(false);
        expect(panel.hasAttribute("aria-modal")).toBe(false);
    });

    test("widening the window while the overlay is open turns it into the side panel", async () =>
    {
        setViewportWidth(400);
        mountPoint(TREE_CONTENT);
        const { mount } = makeMounter();
        rulebook.loadRulebook({ rulesAid: { mount } });

        const button = document.querySelector(".rulebook-aid-launch-button") as HTMLButtonElement;
        const panel = document.querySelector(".rulebook-aid") as HTMLElement;

        button.click();
        await nextFrame();
        expect(document.body.classList.contains("rulebook-aid-locked")).toBe(true);
        expect(panel.getAttribute("aria-modal")).toBe("true");

        setViewportWidth(1400);
        expect(panel.hidden).toBe(false);
        expect(document.body.classList.contains("rulebook-aid-locked")).toBe(false);
        expect(panel.hasAttribute("role")).toBe(false);
        expect(panel.hasAttribute("aria-modal")).toBe(false);
    });

    test("narrowing the window while the side panel is open turns it into a locked overlay", async () =>
    {
        mountPoint(TREE_CONTENT);
        const { mount } = makeMounter();
        rulebook.loadRulebook({ rulesAid: { mount } });

        const button = document.querySelector(".rulebook-aid-launch-button") as HTMLButtonElement;
        const panel = document.querySelector(".rulebook-aid") as HTMLElement;

        button.click();
        await nextFrame();
        expect(document.body.classList.contains("rulebook-aid-locked")).toBe(false);

        setViewportWidth(400);
        expect(panel.hidden).toBe(false);
        expect(document.body.classList.contains("rulebook-aid-locked")).toBe(true);
        expect(panel.getAttribute("role")).toBe("dialog");
        expect(panel.getAttribute("aria-modal")).toBe("true");
    });

    test("custom labels are used for the button and panel", () =>
    {
        mountPoint(TREE_CONTENT);
        const { mount } = makeMounter();
        rulebook.loadRulebook({
            rulesAid: {
                mount,
                label: "Open quick rules",
                hint: "Follow the tree.",
                panelTitle: "Turn flow",
                closeLabel: "Close the tree",
            },
        });

        expect(document.querySelector(".rulebook-aid-launch-button")?.textContent).toContain("Open quick rules");
        expect(document.querySelector(".rulebook-aid-launch-button")?.textContent).toContain("Follow the tree.");
        expect(document.querySelector(".rulebook-aid-toolbar-button")?.textContent).toBe("Turn flow");
        expect(document.querySelector(".rulebook-aid-title")?.textContent).toBe("Turn flow");
        expect(document.querySelector(".rulebook-aid-close")?.getAttribute("aria-label")).toBe("Close the tree");
    });

    test("a tree marked inline stays in the article, mounts at once and creates no button", () =>
    {
        mountPoint(`
## Gameplay

<pq-rules-aid data-rulebook-inline src="/trees/turn.ruletree"></pq-rules-aid>
`);
        const { calls, mount } = makeMounter();
        rulebook.loadRulebook({ rulesAid: { mount } });

        expect(document.querySelector(".rulebook-aid-launch")).toBeNull();
        expect(document.querySelector(".rulebook-aid")).toBeNull();
        expect(document.querySelector(".rulebook-aid-toolbar-button")).toBeNull();
        expect(document.querySelector("#rulebook-content pq-rules-aid")).not.toBeNull();
        expect(calls.length).toBe(1);
        expect(calls[0].root).toBe(document.querySelector("#rulebook-content") as HTMLElement);
    });

    test("rulesAid: false leaves the tree alone", () =>
    {
        mountPoint(TREE_CONTENT);
        const { calls, mount } = makeMounter();
        rulebook.loadRulebook({ rulesAid: false, onReady: () => {} });

        expect(document.querySelector(".rulebook-aid-launch")).toBeNull();
        expect(document.querySelector(".rulebook-aid")).toBeNull();
        expect(document.querySelector(".rulebook-aid-toolbar-button")).toBeNull();
        expect(document.querySelector("#rulebook-content pq-rules-aid")).not.toBeNull();
        expect(calls.length).toBe(0);
    });

    test("a registered mounter is used when the config names none", async () =>
    {
        const { calls, mount } = makeMounter();
        ui.registerRulesAidMounter(mount);

        mountPoint(TREE_CONTENT);
        rulebook.loadRulebook();

        const button = document.querySelector(".rulebook-aid-launch-button") as HTMLButtonElement;
        expect(button).not.toBeNull();
        button.click();
        await nextFrame();
        expect(calls.length).toBe(1);

        ui.registerRulesAidMounter(null);
    });

    test("destroying the rulebook removes the panel and its listeners", async () =>
    {
        mountPoint(TREE_CONTENT);
        const { mount } = makeMounter();
        rulebook.loadRulebook({ rulesAid: { mount } });

        const button = document.querySelector(".rulebook-aid-launch-button") as HTMLButtonElement;
        button.click();
        await nextFrame();

        const api = (document.querySelector("#rulebook-content") as any).pqRulebook;
        api.destroy();
        expect(document.querySelector(".rulebook-aid")).toBeNull();
        expect(document.querySelector(".rulebook-aid-launch")).toBeNull();
        expect(document.body.classList.contains("rulebook-aid-locked")).toBe(false);
    });
});
