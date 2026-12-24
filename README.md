<div align="center">

# Broom Drift

**Fly a broom through three hand-drawn worlds. Skim the river, beat the boss, break open the gate.**

### [▶ Play it in your browser](https://broom-drift.vercel.app)

<img src="docs/gates.webp" width="800" alt="Flying through three gates in a row: from a green meadow into an amber valley, into a red ink world, and back to the meadow">

</div>

You are Wren, a young witch on a broom that is far too fast. Biscuit, your cat, rides on the handle in front and has an opinion about everything. Every world has a boss holding its gate shut. Beat the boss, and the gate tears open onto the next world.

There is nothing to install. It is best on a computer with a mouse. Phones work in landscape, but that part is still early.

## The worlds

| The Painted Meadow | Shadow Valley | The Red Ink |
|:---:|:---:|:---:|
| <img src="docs/world-1.jpg" alt="Skimming a blue river past tall rocks"> | <img src="docs/world-2.jpg" alt="A black silhouette valley under an amber sky"> | <img src="docs/world-3.jpg" alt="Flying low over a red sea under a black sky"> |
| Everything is a plant. **Fire** hits double. | Everything is rock. **Water** hits double. | Everything is wet ink. **Wind** hits double. |

The gates are real portals. The next world is already there behind the hole, and you can fly in from either side.

| Sealed | Opening | Open |
|:---:|:---:|:---:|
| <img src="docs/sealed.jpg" alt="A round stone gate sealed with a keyhole"> | <img src="docs/opening.jpg" alt="The seal tearing apart, with the next world showing through"> | <img src="docs/gate-1.jpg" alt="The open gate with an amber valley behind it"> |

## The bosses

| Old Bramble | The Great Crow | The Ink Wyrm |
|:---:|:---:|:---:|
| <img src="docs/boss-bramble.jpg" alt="A purple thorn ball with one eye and long roots"> | <img src="docs/boss-crow.jpg" alt="A giant crow in front of a pale sun, with bats"> | <img src="docs/boss-wyrm.jpg" alt="A long black ink serpent arching over cracked ground"> |

After the third world you come back to the first, and everything is tougher.

## How to play

<img src="docs/play.jpg" alt="The game screen, with Old Bramble, the locked gate, the elements at the top right and the mini map at the bottom right">

- **Stay low.** Flying close to the ground or water fills your boost, and boosting down there is free. Up high, boosting drains the bar.
- **Turn hard while low** and the broom slides round the corner by itself.
- **Pick the right element.** The green arrow marks the one that hits double in this world. The red arrow marks the weak one.
- **Look for hearts.** Nobody hands them out. Every boss drops one, and three are hidden in each world: over water, on top of a rock and behind a rock.

### Controls

| Do this | With |
|---|---|
| Steer | Mouse |
| Lean harder | <kbd>A</kbd> <kbd>D</kbd> |
| Faster, slower | <kbd>W</kbd> <kbd>S</kbd> |
| Dive, climb | <kbd>↑</kbd> <kbd>↓</kbd> |
| Boost | Hold <kbd>Space</kbd> |
| Attack | Left click. Hold for a big shot |
| Shield | Hold right click. Tap just before a hit to throw it back |
| Big move | Hold both buttons, then let go |
| Fire, wind, rock, water | <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> <kbd>4</kbd> |
| Barrel roll | <kbd>Q</kbd> <kbd>E</kbd> |
| Tuck, flip | Hold <kbd>C</kbd>, tap <kbd>C</kbd> |
| How to fight | <kbd>Tab</kbd> |

## How it is made

Plain HTML, CSS and JavaScript with [three.js](https://threejs.org). No framework and no build step: the browser runs the files as they are written.

- **No art files.** Every hill, creature, cloud and brush stroke is made by code and drawn by custom shaders. The pictures on this page are straight from the game.
- **No sound files.** The music and every effect are synthesised in the browser.
- **Three looks, one engine.** Gouache, silhouette and ink come from the same drawing shader, with wobbly ink lines added on top.
- **Tested rules.** Flight, combos, world rules and the mini map are plain functions with their own tests.

| Where | What |
|---|---|
| `src/flight.js` | how the broom flies |
| `src/worlds.js`, `src/scene.js` | the three worlds, the gates and the drawing |
| `src/beasts.js`, `src/spells.js` | creatures, bosses and spells |
| `src/rules.js` | who is weak to what, and how it gets harder |
| `src/rider.js` | Wren, the broom and Biscuit |
| `src/audio.js` | all the sound |

The full design is in [GAME.md](GAME.md).

## Run it yourself

You need [Node.js](https://nodejs.org). There is nothing to install after that.

```bash
git clone https://github.com/rajatabcx/broom-drift.git
cd broom-drift
npm run dev
```

Then open http://localhost:5180. Run the tests with `npm test`.
