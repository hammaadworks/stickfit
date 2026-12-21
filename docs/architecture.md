# Architecture

```
exercises/*.js  pose keyframes + props, one object per exercise
      │
src/anim.js     timeline: eases between keys (cubic in-out), loops back to the first key
      │
src/body.js     skeleton: bone lengths, forward kinematics, 2-bone IK, body primitives
      │
      ▼  a frame = an ordered list of primitives (cap, dot, ring, path), same structure every frame
src/render.js   ├─ toSvg: one SVG element per primitive, SMIL <animate> over all frames
                └─ raster + png: signed-distance anti-aliased RGBA frames → ffmpeg (GIF), img2webp (WebP)
      │
build.js        writes animations/{svg,gif,webp}/<id>.*, exercises.json, the zip, assets/og.png + favicon,
                index.html (from src/gallery.html), check/<id>.png

site            index.html + assets/site.{css,js}: filters, detail view, customiser, baked SVG download
                play.html: player for links and iframes, forwards ?color&prop&bg&speed&glow to the SVG
```

## The figure

- World: 120 × 120, y down, floor at y = 110. Side view faces +x.
- Bones: torso 30, neck 3.5, head radius 6.5, upper arm 15, forearm 14, thigh 20, shin 19, foot 5.
- A pose: `hip` position, torso angle `t` (0 upright, +90 face down, −90 on the back), head tilt (or `headAbs`), and four limbs `armA`, `armB`, `legA`, `legB`.
- `chin` (side view only): a chin tuck, the head translated back along the torso normal and a touch down, without tilting it; 0 = neutral.
- Focus parts for the glow: `armA`, `armB`, `legA`, `legB`, `core` (hip to neck), `head` (neck to head).
- `chairSide(x0, backTop = 60)`: side-view chair; a lower `backTop` gives a low back to lean over (seated back extension).
- Limb by angles `{ u, l, su, sl }`: absolute angles of the two bones (0 down, 90 forward, 180 up) and optional length scales. A negative scale is a bone pointing away from or toward the viewer (foreshortening), used for pull-aparts and face pulls.
- Limb by target `{ to: [x, y], bend: ±1 }`: two-bone IK; keeps feet planted and hands on floor, bar, rail or chair. For a limb pointing down, bend −1 puts the joint forward (knees), +1 back (elbows).
- Side view: A limbs are near (bright), B limbs far (darker yellow); B copies A unless given. Front view (`view: 'front'`): A is screen-right, shoulders and hips get a small width (`sw`, `hw`).
- Exercises with circles use `at(u)` (pose as a function of loop fraction) instead of keys.

## Customising

Each SVG declares its colours as CSS variables (`--figure`, `--figure-far`, `--prop`, `--prop-far`, `--floor`, `--bg-top`, `--bg-bottom`, `--bg-opacity`, `--fx`) and paints with `currentColor` through a class per colour. A short inline script maps URL options onto those variables when the SVG runs as a document (opened directly, `<object>`, `<iframe>`); in `<img>` it never runs and the defaults show.

## Polish layers

Drawn by `src/anim.js` around the body: a floor shadow (weighted by how close each joint is to the floor, so it never jumps), a soft glow on the exercise's `focus` limbs, and fading `trail`s behind fast joints. Glow and trails carry the `fx` class so `?glow=0` hides them.

## Rules the code enforces

- Every frame must have the same primitive list (the SVG animates attributes, it never adds or removes elements). `build.js` throws if not.
- Each keyframe is normalised (all defaults filled) before interpolation, so any field can change between keys.

## Checking form

`node build.js --check` writes a strip per exercise with each key pose and the midpoint between keys. Every exercise was reviewed this way before release; see `docs/decisions.md` for known compromises.
