# Exit Hypothesis

**Can you figure out what opens the door before Pip does?**

Pip is a tiny robot trapped in a lab. A golden key lies in plain sight, but the lock might care more about which way Pip is facing. Pick a secret rule and watch Pip test it, or solve the puzzle yourself in four tries.

**[Download the English game](https://github.com/aryawuyitong/exit-hypothesis/archive/refs/heads/main.zip)** · [How to play](#how-to-play) · [How Pip reasons](#how-pip-reasons)

![Pip asks “How do I get out?”, tries the key and discovers the trick to the door.](docs/exit-hypothesis-en-9953c3612f.gif)

## How to play

Extract the ZIP and open [index.html](index.html) in your browser. The game runs offline. All dialogue, controls and lab notes are in English.

- **Watch Pip** — Pick one or more conditions and press **Start**. The door requires every condition you selected. Open **Theories** to see which rules still fit the evidence. Changing the rule mid-run clears Pip’s observations.
- **Play** — The lab secretly picks two conditions. Select a pair and press **Try door**. The log reports how many you got right. If neither matched, try the other two.
- **Controls** — Press **Space** for the main action, **R** to reset, or **1–4** to toggle conditions. You can also click the door, key, floor pad, or light switch in the room. Sound starts off.

## How Pip reasons

Four conditions give Pip 15 possible rules. Each rule requires at least one condition.

| Condition | What the door checks | Bit |
| --- | --- | --- |
| Face away | Pip has its back to the door when testing the lock. | 2 |
| Hold key | Pip is carrying the key. | 1 |
| Pad on | The floor pad is lit. Each step on it toggles its state. | 4 |
| Lights off | The room lights are off. | 8 |

The game keeps the secret rule separate from the agent. After each test, the agent receives the conditions it tried and whether the door opened. It discards every rule that predicted the wrong result.

Pip starts with the key, then tests orientation if the first result leaves room for doubt. Later experiments aim to split the remaining possibilities as evenly as possible. When two tests are equally informative, Pip prefers the one that requires fewer changes, with a lower cost for turning around.

An open door can leave a question unanswered. If Pip held the key and faced away, did both matter? Pip keeps testing until only one explanation fits, then exits. The agent runs locally using deterministic logic. The log describes its actions and observations.

## Modify the game

Edit the source files, then rebuild the standalone page with Node.js 18 or later. There are no packages to install.

| File | Purpose |
| --- | --- |
| [src/brain.js](src/brain.js) | Choose experiments and eliminate inconsistent rules |
| [src/ui.js](src/ui.js) | Manage the room, movement, input, and experiment log |
| [src/art.js](src/art.js) | Draw and animate the pixel art on Canvas |
| [src/sfx.js](src/sfx.js) | Synthesize sound effects with Web Audio |
| [src/game.html](src/game.html) and [src/style.css](src/style.css) | Define the interface and responsive layout |
| [build.mjs](build.mjs) | Bundle the source into a single HTML file |

Run these commands from the project root.

```sh
node build.mjs
node build.mjs --check
node tests/brain-test.js
node tests/simulation-test.js
```

The first test covers all 15 rules from each of 16 starting configurations. The second uses a simulated DOM and clock to check both modes, pauses, mid-run rule changes, wins, and losses. Open the rebuilt page in a browser to review the layout and sound.
