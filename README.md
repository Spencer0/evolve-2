# Wild Origins

[Play on GitHub Pages](https://spencer0.github.io/evolve-2/)

Wild Origins is a single-player, real-time strategy game for desktop browsers. Lead a tribe of Dawnlings through ten generations, from a coastal clearing to the outer stars. The campaign ends when the Lyra Kin unite the galaxy or the last member of your tribe dies.

## First day

Click a Dawnling to open its radial menu. Pick **Gather** and choose **Berries** or **Wood**, or click a bush or tree directly. If the menu covers your target, click its center to fold it away while keeping the worker selected. Workers keep gathering the same resource near the first target and wait for regrowth when the patch runs out. Select the worker and choose **Gather → Stop**, or issue a new order.

Another worker can start a research hub from **Build** while the first one gathers. The research hub costs 10 wood in the first two ages. Place new buildings on clear land. Food belongs to the local camp. A lodge expands housing, and you can raise new members at a camp. Keep enough people at home to defend it.

Study tools at the hub to expand Gather. Chopping wood reveals the stone chisel for quarrying. Quarrying reveals the mineral sieve. Picking berries reveals the tracking kit for hunting. These tools carry over into the monkey age.

Watch for eyes in the cave entrances on the starting island. Residents emerge when approached and retreat if you leave their territory. Workers can defend themselves before they learn to hunt.

Open **Skills** to use the current generation’s special ability. Visit completed buildings to assign idle workers. A worker who swims can catch extra food if you time the catch. Watch for treasure and wild animals while exploring.

At the research hub, each discovery opens a new possibility. Study a whole row to master a path. Complete two paths and secure five ports per age. The harbor can build vessels and send an experienced worker or a pair. Click a crew in transit to follow it. Return to the camp to evolve. Elders retain their species and age independently of the new generation.

## Controls

| Input | Action |
| --- | --- |
| Left click | Select a member, inspect a building or interact with a target |
| Right click | Move a selected, available worker or cancel building placement |
| Drag, arrow keys or WASD | Pan the world. Hold Shift with the keys for fast travel |
| Wheel | Zoom toward the pointer |
| M or map icon | Show or hide the minimap |
| Minimap | Jump to a location. The small scale button toggles regional and world views |
| H / Tab | Return home / cycle through idle members |
| J / Esc | Open the journal / go back a level or deselect |
| Space | Pause or resume. The speed control cycles through 1×, 2× and 4× |

The game saves automatically in local browser storage. Settings includes manual save and a confirmed restart. Progress stays on this browser and site. The simulation stops when you close the page.

## Development

Serve the repository root with `python3 -m http.server 8000` and visit `http://localhost:8000/`. No package installation or build is required.

- `world.js` generates the archipelago and terrain tiles.
- `game.js` runs the population, economy, research and combat simulation.
- `view.js` draws the world, sprites and animations.
- `ui.js` handles canvas controls, input and frame timing.
- `models.py` generates the original sprites in `art/` using Blender 4.3 and Cycles. To regenerate, run `blender -b -t 4 -P models.py` from the project root. Append `-- unit0 house0` to render specific sprites.

Nunito is bundled under the [SIL Open Font License](files/Nunito-OFL.txt). The [original design brief](PROMPT.md) records the starting request.

GitHub Pages serves the root of the `gh-pages` branch. To publish an updated main revision, push that revision to both `main` and `gh-pages`.
