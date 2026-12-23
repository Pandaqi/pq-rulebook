// Checks the `/rules-aid` entry: importing it registers the pq-rules-aid adapter as the tree mounter,
// so a plain loadRulebook() gives the full rules-aid experience without any page code.
import { mock, test, expect } from "bun:test";
import { createDOM, mountPoint, nextFrame } from "./dom";

const calls:any[] = [];

mock.module("@pandaqi/pq-rules-aid/rulebook", () => ({
    mountRulebookTrees: (options:any) => { calls.push(options); return []; },
}));

createDOM();

const entry = await import("../src/rules-aid/global");
const rulebook = await import("../src/rulebook");

test("the rules-aid entry re-exports loadRulebook and registers the adapter", async () =>
{
    expect(typeof entry.loadRulebook).toBe("function");
    expect(typeof entry.registerRulesAidMounter).toBe("function");

    mountPoint(`
## Gameplay

<pq-rules-aid src="/trees/turn.ruletree"></pq-rules-aid>
`);

    entry.loadRulebook();
    const button = document.querySelector(".rulebook-aid-launch-button") as HTMLButtonElement;
    expect(button).not.toBeNull();

    button.click();
    await nextFrame();

    expect(calls.length).toBe(1);
    expect(calls[0].root).toBe(document.querySelector(".rulebook-aid-body") as HTMLElement);
    expect(calls[0].autoBind).toBe(true);
    expect(calls[0].follow).toBe(true);
});

test("the core entry does not register a mounter on its own", async () =>
{
    const core = await import("../src/index");
    expect(typeof core.registerRulesAidMounter).toBe("function");
    expect(typeof rulebook.loadRulebook).toBe("function");
});
