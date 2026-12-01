# Interactive examples

This is the part that makes a web rulebook better than a PDF. The reader presses a button and a real, random example of the game plays out: cards dealt, dice rolled, a turn resolved, with an explanation of why.

The framework supplies the button, the layout and the output. You supply the game logic, because only you know how your game works.

## Mark the spot

```html
<div data-rulebook-example="turn"></div>
```

Or in Hugo, with the `rules-example` shortcode and `id="turn"`.

## Write the logic

```js
loadRulebook({
    examples: {
        turn: {
            buttonText: "Generate a turn",
            callback: (sim) => {
                const out = sim.getOutputBuilder();

                const roll = 1 + Math.floor(Math.random() * 6);
                out.addParagraph(`You rolled a ${roll}.`);

                if (roll >= 5) {
                    out.addParagraph("That is a success: move two squares.");
                } else {
                    out.addParagraph("Nothing happens.");
                }
            }
        }
    }
});
```

The callback runs every time the button is pressed, so a second press produces a different turn. The point is variation, not control.

## The output builder

```js
const out = sim.getOutputBuilder();

out.addParagraph("Text");
out.addParagraphList(["One", "Two"]);
out.addNode(someElement);
out.addNodeList([a, b]);
```

Output is written as you go, not collected and flushed at the end. That sounds like a detail; it is what keeps the example code readable.

## Settings

Sometimes the example needs an input: number of players, which expansion, a difficulty.

```js
loadRulebook({
    examples: {
        turn: {
            callback: (sim) => {
                const players = sim.getSettings().players;
                // ...
            },
            settings: {
                players: {
                    type: "number",
                    label: "Number of players",
                    default: 3
                }
            }
        }
    }
});
```

Types are `text`, `number`, `radio`, `checkbox`, `enum`, `input` and `group`, matching the `SettingType` enum. `values` lists the options for the choice types, and `keys` optionally gives them custom values.

Keep this to what the example actually needs. The framework's own advice: if you find yourself adding five settings, the example is probably trying to teach too much at once.

## Simulating instead of displaying

The same callback can run a thousand times to check the game's balance.

```js
examples: {
    turn: {
        simulator: {
            enabled: true,
            iterations: 1000,
            silent: true,
            callbackInitStats: (stats) => { stats.wins = 0; },
            callbackFinishStats: (stats) => { console.log(stats.wins / 1000); }
        }
    }
}
```

Pressing the button then produces no output on the page; the results go to the console. Use `sim.stats` to count whatever you care about.

That is not a feature most rulebooks need. It is the reason I built the example system as a callback in the first place: the same code can show a turn or play ten thousand of them.

## Custom assets

Opening the rulebook from disk means the browser will not load local images for the examples. The toolbar shows an upload button in that case, and whatever the reader uploads is available under `window.pqRulebookCustomResources`.

On a served page none of that matters. It exists so that a single HTML file you email to someone still works.
