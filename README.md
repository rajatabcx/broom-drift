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
| <img src="docs/world-1.jpg" alt="Flying low over thick green grass toward a river"> | <img src="docs/world-2.jpg" alt="A black silhouette valley under an amber sky"> | <img src="docs/world-3.jpg" alt="Flying low over a red sea under a black sky"> |
| Everything is a plant. **Fire** hits double. | Everything is rock. **Water** hits double. | Everything is wet ink. **Wind** hits double. |

The gates are real portals. The next world is already there behind the hole, and you can fly in from either side.

| Sealed | Opening | Open |
|:---:|:---:|:---:|
| <img src="docs/sealed.jpg" alt="A round stone gate sealed with a keyhole"> | <img src="docs/opening.jpg" alt="The seal tearing apart, with the next world showing through"> | <img src="docs/gate-1.jpg" alt="The open gate with an amber valley behind it"> |

## The bosses

| Balor | Morrigan | Ouroboros |
|:---:|:---:|:---:|
| <img src="docs/boss-bramble.jpg" alt="Balor, a purple thorn monster with one huge eye, standing on long tentacles while stones hang in the air"> | <img src="docs/boss-crow.jpg" alt="Morrigan, a giant lean black crow with folded wings in front of a low sun"> | <img src="docs/boss-wyrm.jpg" alt="Ouroboros, a black and white serpent rearing out of a red sea under a huge moon"> |

The first time you fly past one, time stops. The camera circles it, its name lands, and you are back in the very same moment. Each boss has three lives and one power:

- **Balor** sends roots bursting out of the ground in front of you. Red lines show where, so swerve.
- **Morrigan** puts the light out. Watch for its eyes, then roll or shield.
- **Ouroboros** breathes in and drags you toward its mouth. Turn and boost away.

After its power a boss is worn out for a few seconds. That is your moment: hits count double.

Take one of its lives and the whole picture snaps to black and white for an instant:

<img src="docs/impact.jpg" alt="An impact frame: Balor as a black cut-out on white, with black lines rushing in from every side">

After the third world you come back to the first, and everything is tougher.

## How to play

<img src="docs/play.jpg" alt="Balor sends thorny roots bursting out of the ground, with red lines showing where the next ones will come">

- **Stay low.** Flying close to the ground or water fills your boost, and boosting down there is free. Up high, boosting drains the bar.
- **Turn hard while low** and the broom slides round the corner by itself.
- **Pick the right element.** The green arrow marks the one that hits double in this world. The red arrow marks the weak one.
- **Watch your magic.** You have six shots, then you run dry. Magic comes back when you stop shooting, much faster down low, so attack, dive, and come back.
- **Look for hearts.** Nobody hands them out. Every boss drops one, and three are hidden in each world: over water, on top of a rock and behind a rock. Pass close by and it flies to you. Down to two, and the mini map shows where they beat.

### Controls

| Do this | With |
|---|---|
| Steer | Mouse, or <kbd>←</kbd> <kbd>→</kbd> |
| Lean harder | <kbd>A</kbd> <kbd>D</kbd> |
| Faster, slower | <kbd>W</kbd> <kbd>S</kbd> |
| Dive, climb | <kbd>↑</kbd> <kbd>↓</kbd> |
| Boost | Hold <kbd>Space</kbd> |
| Attack | Left click or <kbd>Enter</kbd>. Hold for a big shot |
| Shield | Hold right click or <kbd>Shift</kbd>. Tap just before a hit to throw it back |
| Big move | Hold attack and shield, then let go |
| Fire, wind, rock, water | <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> <kbd>4</kbd> |
| Barrel roll | <kbd>Q</kbd> <kbd>E</kbd> |
| Tuck, flip | Hold <kbd>C</kbd>, tap <kbd>C</kbd> |
| How to fight | <kbd>Tab</kbd> |

## How it is made

Plain HTML, CSS and JavaScript with [three.js](https://threejs.org). No framework and no build step: the browser runs the files as they are written.

- **No art files.** Every hill, creature, cloud and brush stroke is made by code and drawn by custom shaders. The pictures on this page are straight from the game.
- **Only the music is a recording.** The songs are made with [Suno](https://suno.com). Every other sound is synthesised in the browser.
- **Three looks, one engine.** Gouache, silhouette and ink come from the same drawing shader, with wobbly ink lines added on top.
- **Tested rules.** Flight, combos, world rules and the mini map are plain functions with their own tests.

| Where | What |
|---|---|
| `src/flight.js` | how the broom flies |
| `src/worlds.js`, `src/scene.js` | the three worlds, the gates and the drawing |
| `src/beasts.js`, `src/spells.js` | creatures and spells |
| `src/bosses.js`, `src/entrance.js` | the bosses' powers, and how you meet them |
| `src/limbs.js` | wings and tentacles |
| `src/foliage.js` | grass and leaves, moved by one wind |
| `src/rules.js` | who is weak to what, and how it gets harder |
| `src/rider.js` | Wren, the broom and Biscuit |
| `src/audio.js`, `music/loops` | all the sound |

The full design is in [GAME.md](GAME.md).

## Run it yourself

You need [Node.js](https://nodejs.org). There is nothing to install after that.

```bash
git clone https://github.com/rajatabcx/broom-drift.git
cd broom-drift
npm run dev
```

Then open http://localhost:5180. Run the tests with `npm test`.
