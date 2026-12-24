# Characters: ChatGPT image, then Meshy, then the game

Make them in this order, so if credits run out you already have the ones that matter:
**1 Rider, 2 Biscuit the cat, 3 Broom, 4 Kite Ninja, 5 Ink Wyrm.**

## How to do each one
1. Paste the prompt in ChatGPT. Ask for front, side and back as **three separate images** of the same character.
2. Check: arms and legs clear of the body, whole character in frame, plain background, no black outlines.
3. In Meshy use **Image to 3D** (multi-image if your plan has it). Pick the polygon target below, turn on symmetry only where I say so.
4. Only the Rider and the Ninja need Meshy's **rigging**. The others I move with code.
5. Export **GLB** with textures into `broom-drift/assets/models/`, using the file name given.

**Why no outlines or shadows in the image:** the game draws the ink lines, brush patches and hard shadows itself, differently in each world. If they are baked into the texture they will look wrong in two worlds out of three.

---

## 1. Rider: "Wren"  ->  `rider.glb`
A young delivery witch with a cosy, small-town feel. Seen from **behind** almost the whole game, so the back is the design. Target about 15,000 triangles. Rig: yes. Symmetry: off.

> Full-body character design of an original young village delivery witch named Wren, about 15, stylised proportions, 5 heads tall, slim, warm hand-painted animated-film feel. Short fluffy copper-red bob haircut that ends at the jaw. Mustard-yellow headscarf tied over the hair with a knot on top whose two long ends stand up like rabbit ears. Loose knee-length indigo-blue dress with puffy long sleeves, small round cream collar, rust-red belt, cream hem. Cream bloomers, red-and-cream striped socks, chunky worn brown ankle boots. A brown leather postbag with a rust-red flap and one brass buckle worn on the lower back, with a small brown-paper parcel tied in red string strapped on top. Standing in a relaxed A-pose, arms 40 degrees away from the body, legs apart, fingers slightly open, calm determined expression. Show the FRONT view. Flat, even, shadowless lighting. Clean matte solid colours with clear edges between materials. No outlines, no line art, no painted shadows, no texture noise. Plain light grey background. Orthographic look, full body in frame, nothing cropped, no text, no broom, no hat.

Then: *"Same character, exact same outfit and pose, now the BACK view"*, and again for the *"LEFT SIDE view"*.

Leave the scarf out: I add the long red one in code so it can really fly in the wind. If the skirt comes out stiff, that is fine, I can swap it for the cloth one the game already has.

## 2. The cat: "Biscuit"  ->  `biscuit.glb`
Small: about a third of Wren's sitting height. Rides on the handle in front of her hands and turns his head back to complain. Target about 5,000 triangles. Rig: no, I move the head, ears and jaw in code. Symmetry: off.

> Full-body character design of an original small, very fluffy, extremely grumpy cat named Biscuit. Long charcoal-grey fur with darker stripes on the forehead and tail, cream chest, cream muzzle and cream paws. Wide flat face, big cheek tufts, small downturned frowning mouth, half-closed heavy eyelids over large amber eyes, a triangular bite missing from the left ear. Rust-red collar with one small round brass bell. Sitting upright facing forward, front paws together, looking personally disappointed. NO tail visible. FRONT view. Flat, even, shadowless lighting. Clean matte solid colours, fur shown as chunky clumps, not fine strands. No outlines, no line art, no painted shadows. Plain light grey background, full body in frame, no text.

Then back and left side.

**Tail, separate:** -> `biscuit_tail.glb`, about 1,500 triangles. *"Only the tail of the same cat, straight and vertical, thick and fluffy, charcoal grey with darker rings and a cream tip, cut off flat at the bottom."* I bend it in code so it can lash about.

## 3. Broom  ->  `broom.glb`
Target about 6,000 triangles. Rig: no. Symmetry: off.

> Product-style design of an original magical flying broom, side view, perfectly horizontal, handle pointing left. Long, slightly crooked dark walnut handle with a natural bend and a carved spiral grip near the front. A small brass storm lantern hangs from a hook at the very front tip. Small leather saddle pad in the middle and two folding brass foot pegs. Big full bundle of golden straw bristles, thick and flared, tied with three bands of rust-red cord, a few straws sticking out. Flat, even, shadowless lighting, clean matte solid colours, no outlines, no painted shadows. Plain light grey background, whole object in frame, no character, no text.

Then top view and the view from directly behind.

## 4. Shadow Valley enemy: "Kite Ninja"  ->  `ninja.glb`
He is pure black in the game, so **only his outline matters**. Target about 10,000 triangles. Rig: yes. Symmetry: off.

> Full-body character design of an original ninja who rides the wind, designed to be recognised by silhouette alone. Lean, long legs, very wide conical straw hat with a ragged edge, a tall ponytail behind it, two long torn cloth strips from the belt, large angular shoulder guard on the left shoulder only, wrapped forearms and shins, split-toe boots, one short curved sword across the lower back. Standing in an A-pose, arms well away from the body, legs apart. FRONT view. Dark charcoal clothing with small bone-white wraps. Flat, even, shadowless lighting, matte solid colours, no outlines, no painted shadows. Plain light grey background, full body in frame, no text.

Then back and left side. His kite I build in code.

## 5. Red Ink boss: "The Ink Wyrm"  ->  `wyrm_head.glb`, `wyrm_body.glb`
Two separate small models. I repeat the body piece about 30 times and move it like a snake. About 10,000 and 3,000 triangles. Rig: no. Symmetry: on.

> **Head:** Creature head design of an original giant sky serpent made of dried black ink and cracked bone. Long narrow skull like a heron crossed with an eel, closed jaw with a few long needle teeth showing, no eyes, a single vertical red slit in the forehead, long swept-back bone horns like calligraphy brush strokes, ragged ink-black frill behind the jaw. Neck cut off cleanly and flat at the back. FRONT view. Matte black, bone white and one deep red only. Flat, even, shadowless lighting, no outlines, no painted shadows. Plain light grey background, whole head in frame, no text.

> **Body piece:** One single body segment of the same serpent, like one bead of a necklace: a short thick barrel shape, matte black ink scales, one bone-white rib plate on the belly, one tall ragged dorsal fin like a brush stroke on top, both ends cut flat. Side view. Same lighting and background.

---

If an image comes out good but not exact, keep it. Send me the images before you spend Meshy credits and I'll tell you what would break in 3D.

---

## New creatures and bosses
Same rules as above: three views, flat light, no outlines, plain grey background. No rig. **Model the wings as separate files**, laid flat, so I can flap them in code.

**6. Bumble** (Meadow) -> `bee.glb`, `bee_wing.glb`, about 3,500 triangles
> An original fat, bad-tempered bumblebee creature, round fuzzy body with thick mustard and dark plum stripes, small dark head, two big cream angry eyes under heavy brows, short frown, little curled antennae, one long cream stinger at the back, six stubby legs. No wings.

**7. Dusk Bat** (Shadow Valley) -> `bat.glb`, `bat_wing.glb`, about 2,500 triangles
> An original small round bat, readable by silhouette alone, two very tall pointed ears, tiny fangs, big glowing amber eyes, egg-shaped body, dark charcoal. No wings. Wing as its own image: one single bat wing, spread flat, with three long jagged points.

**8. Ink Moth** (Red Ink) -> `moth.glb`, `moth_wing.glb`, about 3,000 triangles
> An original large moth creature, matte black furry body with a bone-white collar, two round red eyes, feathery bone-white antennae. No wings. Wing pair as its own image: one black upper wing and one bone-white lower wing, each with a round red eye spot.

**9. Old Bramble** (Meadow boss) -> `bramble.glb`, about 12,000 triangles
> An original giant floating bramble monster, huge round deep-purple body covered in long curved cream thorns, one enormous furious yellow eye under heavy angry brows, wide jagged mouth with crooked thorn teeth, a crown of big ragged green leaves on top. No vines below. One hanging thorny vine as its own image -> `bramble_vine.glb`.

**10. The Great Crow** (Shadow Valley boss) -> `crow.glb`, `crow_wing.glb`, about 9,000 triangles
> An original colossal crow, readable by silhouette alone, long heavy cracked beak, ragged throat feathers, small glowing amber eyes under a sharp brow, long fanned tail with uneven feather tips, talons tucked. Matte black. No wings. Wing as its own image: one single huge crow wing, spread flat, with seven long separated finger feathers.
