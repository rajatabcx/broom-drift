# Broom Drift

Lift off, drift through drawn worlds. Web game, desktop and phone.

## Loop
1. **Play.** One button, and she lifts off.
2. **Fly low to charge.** The boost bar fills only when you are close to the ground or water: about 4 seconds at grass height, much slower at 5 m, nothing up high. Boosting with Space is free below about 7 m: the bar holds still, even when empty. Above that it drains.
3. **Slide the corners.** Turn hard while low and her tail swings out by itself, turning far tighter than up high. Pink hoops sit half sunk at every sharp corner. Sliding through one is a Perfect corner. Clean flying, low flying and slides raise the pace.
4. **Fight.** Four elements, two buttons, and every world has a weakness.
5. **Beat the boss, open the gate.** The gate is a portal into the next world.

## Worlds
| | World | Look | Creatures | Boss |
|---|---|---|---|---|
| 1 | The Painted Meadow | gouache patches, warm sun, thin ink lines | thorn balloon, bumble | Balor |
| 2 | Shadow Valley | everything black against amber haze, you included | kite ninja, dusk bats in threes | Morrigan |
| 3 | The Red Ink | black, bone white, one red, dry brush sky, huge moon | ink blot, ink moth | Ouroboros |

## Rules set by Rajat (src/rules.js, tested)
- Worlds only go forward, in a circle: 1, 2, 3, 1. Never back.
- A gate can be entered from either side. It is a true portal: the next world is really there behind the hole, and you are in it the moment you cross. No morphing.
- Hits an enemy takes: 1 in the first world, one more after every gate. World 1 on lap 2 takes 4. Counted in plain hits of a normal element: the strong one needs half as many, the weak one twice as many.
- Every world has a boss from the very first lap. Its gate is sealed, solid, with a keyhole, until the boss falls. That is how you know a world is cleared. If the fight carries you more than 1.5 km from the gate, a new one opens ahead.
- Hearts are never given. One falls from each boss, and three are hidden per world, 300 m or more off the road: over water, on top of a rock, behind a rock. A heart within 20 m flies to you, if you need one. The mini map shows a boss's heart always, a hidden one within 230 m, and all of them, beating, once you are down to two hearts. The beat quickens as you get near. A full row of hearts leaves them where they are.
- Hoops vanish as you fly through. Every stretch of road is laid out at random.
- On the mini map every creature has its own shape. Red ones shoot, yellow ones ram you, pale ones leave traps. A small arrow means it is well above or below you.
- Danger is shown, never handled: mini map, an arrow after a hit, and the cat calling the side.

No comic-book world (Rajat's call). Flat poster look is a maybe for later.

## Controls
Browser first. On phones the game asks for landscape; phone polish comes later.

| | Desktop | Phone |
|---|---|---|
| Steer | point the mouse. A D lean harder. Arrows steer without a mouse, down climbs | left joystick |
| Speed | W faster, S slower | builds by itself |
| Slide | turn hard while low, no button | same |
| Boost | hold Space | BOOST |
| Tuck, flip | hold C, tap C | TUCK |
| Barrel roll | Q E, or hold a full turn | hold the stick over, or swipe right side |
| Attack | left click or Enter | CAST |
| Shield | right click or Shift (F works too) | WARD |
| Element | only 1 2 3 4 | element buttons |
| How to fight | Tab | Pause, How to fight |

## Fighting (src/moves.js, src/combo.js)
Two buttons. Left click attacks, right click shields (can be swapped in the pause screen).
| Do | Get |
|---|---|
| tap attack | quick shot, 1 hit, uses 1 magic |
| hold attack | big shot, 3 hits and a splash, uses 2 magic |
| tap defend just before a hit | throws it back |
| hold defend | shield, until it runs out |
| hold both, let go | big move, about 4 hits to everything near, costs shield, not magic |

**Magic.** Six for everything. It starts coming back .8 s after your last shot: about 4.5 s in all up high, under 2 s at grass height. So there is a time to attack and a time to dive and hide.

## Bosses (src/bosses.js)
Three lives each, 40 plain hits a life in world 1 and 4 more after every gate. One volley can never take more than one life. The rhythm is always: it fights, it warns you, it uses its power, it is worn out for 5.5 s and hits count double. Losing a life makes it furious: untouchable for 2 s, then its power straight away, and stronger.

| Boss | Power | How to survive | Extra |
|---|---|---|---|
| Balor | Roots burst out of the ground on the line you are flying. Red lines show where, 1.2 s before | swerve | from the second life they come in pairs |
| Morrigan | Nightfall. The light goes out, it leaves the mini map, and only its eyes show before it dives | roll, or swerve late | tap the shield as it hits and it is stunned for 7.5 s |
| Ouroboros | The big breath pulls you into its mouth | fly away and boost | a big shot makes it choke for 7.5 s |

Small creatures back off while a boss uses its power. `tools/duel.js` fights bosses the way a person might, for tuning.

Weaknesses (src/rules.js):
| World | Made of | Double | Half |
|---|---|---|---|
| 1 Meadow | plants | fire | water |
| 2 Shadow Valley | rock | water | rock |
| 3 Red Ink | wet ink | wind | fire |

Change element between two attacks and they mix: the damage is the average of the two, and it always splashes. Rock is not the best anywhere yet: it is waiting for a fourth world.
The old 65-move version is kept in archive/.

## Feel (src/surface.js)
Close to water: curling walls of water, foam wake, plume, skips. Close to land: flattened grass, petals, dust. Speed lines lie on the ground. Clouds can be flown through. Past 350 km/h: vapour ring and a boom.
In the air (src/life.js): bird flocks that scatter, and pink signs that show which way a corner turns.
Signs, never help: nothing lifts you, steers you or climbs hills for you. The player controls everything.

## What makes it better
- Fly low to charge the boost, turn hard while low to slide.
- Near misses: skimming ground, water or rock pays speed.
- Biscuit rides on the handle in front and turns round to comment.
- Slow motion for a beat on a perfect gate or a fusion.

## Where it stands (25 December 2026)
Built: all three worlds, see-through gates, flight, drift, boost, dive, tuck, rolls, somersault, weaknesses, tap, hold and big moves, shield and counter, pace, drift corners, water and ground reactions, six creatures, three bosses, mini map, sound and music, touch controls.
Stand-ins until the Meshy models arrive: rider, broom, Biscuit, enemies, wyrm.
Not built yet: loading GLB models, landmarks from WORLD_MODELS.md, ghost of your best run, online leaderboard.

## Online
- **Her hands** close round the stick in every pose (`grip` in `src/rider.js`); only a hand lifted to cast or balance lets go. Until 26 December they hung in the air in front of her, which nobody saw from behind.
- **Name, description and preview image** are in the head of `index.html`. The image people see when the link is shared is `preview-2.jpg` (1200 x 630; give a new picture a new name, chat apps remember the old one), made from the game by `tools/preview-image.js`, and so are the icons in `icons/`. `robots.txt` and `sitemap.xml` are for search engines. If the address ever changes, it is written in all three.
- Play: https://broom-drift.vercel.app
- Every push to `main` goes live by itself. `.vercelignore` keeps the notes, tests, pictures and old versions off the site.

## Run it
- `npm run dev`, then open http://localhost:5180
- `npm run phone` also opens it to your own Wi-Fi and prints the address.
- `npm test` checks the flight physics, combos, rules and mini map. `tools/bot.js` flies the game by itself to look for crashes.

The older drift on Space (hold to slide, let go for a kick) is kept in archive/drift-on-space/.

## Grass and leaves (World 1)

`src/foliage.js`. One wind (`gust`) moves over the land, and both the grass and the trees read it. Trees are thousands of flat dabs of paint over dark balls; each dab has one tone, and it steps lighter or darker as the wind drags light through the crown. Grass is drawn only near the camera and only when she flies low. The versions from before are in `archive/before-leaves`.

## Entrances, impact frames, music

- **Meeting a boss** (`src/entrance.js`): it stands by the last straight before the gate and watches her come. From 1000 m the music goes dull and Biscuit gets nervous. The moment she can see it (`MEET`: 410 to 460 m, in the picture, with no hill, rock or tree in between) time stops: the camera leaves her shoulder, races down the line of sight, goes once all the way round the boss, it roars on an impact frame, its name lands, and the camera races back to the very same moment. 5.6 seconds close by, up to 6.4 from far away. Only the name is shown, never what it can do (that is in the Tab page). Click, Space, Enter or Escape skips it. Hitting it first starts it too. For people who ask for less motion there is no camera move, only the name.
- **Bodies** (`src/limbs.js`, `src/beasts.js`): Morrigan's wings are three bones on springs with 37 feathers each. Only the shoulder is driven; the rest follows, folds on the way up and tucks in a dive. She is drawn out long from beak to tail like a spear (`LONG`), and in a dive the wings lie flat back so she becomes an arrow. Her torso is sculpted as one smooth piece from a list of muscles. She is built like a long-distance runner: deep narrow chest, small waist, long tight muscle (`BUILD`; the strong, oiled one is kept as build 1). She stays black, with no pattern: only light shows the muscle. Balor's tentacles keep their own shape and lean the opposite way to where he moves, the tips a little later than the roots. No other physics.
- To look at it: `tools/demo.html` flies to each boss by itself. `tools/meetcheck.js` measures it: in view, back where it began, no jumps, never underground.
- **Impact frames** (`IMPACT` in `src/main.js`, drawn at the end of `finM` in `src/scene.js`): the roar, every life a boss loses, its defeat, and a very short one when a boss hits you. Small creatures never cause one. At most three pictures in a set and never two sets within a second, so it does not strobe. They are off for people who ask their computer for less motion.
- **Music** (`SONG`, `THEME`, `FIGHT` in `src/audio.js`): each file plays its opening once, then goes round between two matching points. From world to world one song fades out while the next fades in, both at once over 5 seconds, so there is never a silent moment. A boss's song starts on its roar and speeds up 3% for every life it loses. It sounds muffled in the crow's dark, and stops dead on an impact frame. If a song is missing, the built-in band plays. Six songs: a background and a boss song for each world. The files as they came from Suno stay in `music/` on this computer; the game plays the cut ones in `music/loops`.

## A run, from start to finish (src/powers.js, src/homecoming.js, src/picture.js, src/cards.js)
- **Continue:** the last gate she came through is saved in the browser (`broom.run`), with her score, hearts and powers. The start page then offers Continue and New game. Falling costs half the score she had at that gate; in return her hearts are full. A fall in World 1 of a new run leaves the older save alone; the first gate of the new run replaces it.
- **Powers:** three seconds after any boss falls, time all but stops and three cards come up: one to stay alive, one to fight, one to fly, in any order. If she is through the gate before they come up, they come up on the other side. 11 powers, most of them twice. The three on the table last time never come straight back while anything else is left. Clicks are ignored for the first 0.75 s, so a shot meant for the boss does not choose for her. Keys 1 2 3 work too.
- **Cards are drawn by the world she is in,** in code, a new drawing every time: painted meadow, black shapes before the sun, red ink under the moon.
- **The ending:** through Ouroboros's gate she is home. Nobody steers: she flies a low circle with the fewest rocks on it, trees are cleared from its path, and the camera comes round to her face. Enter, Space or a click skips it. Then the picture, and Fly on.
- **Lap 2 and after:** every boss starts one step angrier (`Bo.hard.lap`), on top of the extra hits.
- **The picture:** 1200 x 675, one frame taken with its own camera, at the end and after every fall. Save, Copy, or Share on a phone. Nothing is uploaded.
- Simulated fights (skill .7, 3 each): lap 1 loses 2.3 / 5.0 / 2.3 hearts, lap 2 without powers 2.0 / 8.0 / 3.7, lap 2 with three powers 2.7 / 5.7 / 1.0. Morrigan is the hardest by far.
- `tools/ending.js` flies through the last gate and lays the ending out as one sheet.

## Take-off and the start page

- **Take-off** (`src/takeoff.js`): she ducks for 0.38 s, then a column of air slams into the ground under the broom and throws her 15 m up. The grass is pressed flat in a circle that runs outward, three rings and torn grass fly off along the ground.
- **Start page:** the first world's song plays there, a little quieter, and simply carries on when Play is pressed. Browsers stay silent until the first click or key. M turns the sound off, but the page no longer says so: Rajat did not want the line there.
