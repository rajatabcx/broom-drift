# World models: ChatGPT image, then Meshy, then the game

Do the Rider, Biscuit and the Broom in `CHARACTERS.md` first. Then these, top to bottom.
Trees, grass, rocks, clouds and water stay in code: there are thousands of them and they have to change style at every gate.
These are the **big things you remember**, a few per world.

**For every one:** Image to 3D, no rig, export GLB with textures into `broom-drift/assets/models/`.
**Add this line to the end of every prompt:**

> Single object, whole object in frame, three-quarter view from slightly above, flat even shadowless lighting, clean matte solid colours with clear edges between materials, chunky readable shapes, no outlines, no line art, no painted shadows, no ground, no background scenery, no text, plain light grey background.

Then ask for *"the same object, straight FRONT view"* and *"the same object, BACK view"*.

## World 1: The Painted Meadow
**1. Windmill** -> `windmill.glb`, about 8,000 triangles
> An original crooked old stone windmill in a storybook style. Round tapered tower of warm sandstone blocks leaning slightly left, mossy base, small arched wooden door, two round windows, a tall bent slate roof like a witch's hat, a little wooden balcony halfway up. No sails attached.

**2. Windmill sails** -> `windmill_sails.glb`, about 2,500 triangles (separate so I can spin them)
> Four windmill sails in a cross on a wooden hub, seen straight from the front. Old timber lattice frames with patched cream canvas, one patch in rust red, one sail slightly torn.

**3. Ruined aqueduct piece** -> `aqueduct.glb`, about 5,000 triangles (I repeat it, you fly under it)
> One single arch section of an ancient ruined stone aqueduct, very tall and narrow, two thick pillars and one round arch, warm terracotta and sandstone blocks, chipped edges, ivy on one pillar. Left and right ends cut flat so sections can be lined up.

**4. Thorn balloon (enemy)** -> `thorn.glb`, about 4,000 triangles
> An original floating seed creature: a fat round purple pod covered in thick curved thorns, one big grumpy yellow eye, small frowning mouth with two teeth, three curly green leaves on top like a propeller, thin root tail hanging below.

## World 2: Shadow Valley (only the outline shows, so shape is everything)
**5. Cliff temple** -> `temple.glb`, about 9,000 triangles
> An original tall narrow mountain temple with five stacked roofs, each roof with long upturned pointed corners, thin wooden pillars, hanging lanterns at the corners, a long staircase at the front, a tall spire with rings on top. Very clear, spiky silhouette. Dark charcoal wood.

**6. Hanging bridge posts** -> `bridge_post.glb`, about 2,500 triangles (I add the ropes in code)
> One tall wooden gate post for a rope bridge, two leaning timber posts joined by two crossbeams, ragged cloth strips and small wind bells hanging from it, sharpened tops. Dark charcoal wood.

**7. Giant warrior statue** -> `statue.glb`, about 9,000 triangles
> An original colossal stone warrior kneeling on one knee, both hands resting on a huge broken sword stuck in the ground, wide helmet with one long horn (the other is broken off), torn stone cape. Readable from far away. Dark grey stone.

## World 3: The Red Ink
**8. Giant ribcage** -> `ribs.glb`, about 6,000 triangles (you fly through it)
> The huge fossil ribcage of an unknown sea creature, a long curved spine on top with nine pairs of tall curved ribs forming a tunnel, some ribs snapped, weathered bone white with black cracks.

**9. Broken bell tower** -> `belltower.glb`, about 7,000 triangles
> An original thin black stone bell tower, snapped in half near the top and leaning, one enormous cracked bone-white bell still hanging inside, sharp narrow windows, dead vines. Matte black stone and bone white only, one red cloth tied to the bell.

**10. Ink heron statue** -> `heron.glb`, about 5,000 triangles
> A tall thin heron statue standing on one leg, wings half open like brush strokes, long sharp beak pointing up, made of matte black stone with bone-white cracks and one red eye.

## If credits are short
Windmill, temple, giant ribcage. One landmark per world changes the feel the most.
