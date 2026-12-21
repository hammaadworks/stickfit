<p align="center">
  <img src="animations/gif/burpees.gif" width="150" alt="Burpees">
  <img src="animations/gif/pull-up.gif" width="150" alt="Pull-up">
  <img src="animations/gif/kettlebell-swing.gif" width="150" alt="Kettlebell swing">
  <img src="animations/gif/sit-to-stand-band.gif" width="150" alt="Sit-to-stand with band">
</p>

<h1 align="center">stickfit</h1>

<p align="center">
  <strong>Free, modest exercise animations.</strong><br>
  One plain yellow stick figure. No bodies, no clothes, no text. Recolour it, resize it, link it or download it.
</p>

<p align="center">
  <a href="https://hammaadworks.github.io/stickfit/"><strong>Browse all moves →</strong></a>
  ·
  <a href="https://hammaadworks.github.io/stickfit/stickfit-animations.zip">Download everything</a>
  ·
  <a href="https://github.com/hammaadworks/stickfit/issues/new?title=Move%20request:%20">Request a move</a>
</p>

---

## Why

Most exercise demos are photos, videos or 3D models of real bodies. I wanted demos I could put in front of anyone, my parents included, that show the movement and nothing else. So every move here is one simple stick figure, drawn from pose keyframes in code, with correct form checked frame by frame.

## What's inside

**38 looping animations**, each as an animated **SVG**, **GIF** and **WebP**:

| Set | Moves |
|---|---|
| **Calisthenics** | band pull-apart, band face pull, kettlebell swing, mudgar swing, pull-up, bar hang, top hold, dumbbell press, dumbbell row, curls, goblet squat, glute bridge, push-up, shoulder taps, mountain climbers, leg raises, fist plank, hollow hold, burpees, band punches |
| **Gentle strength, 50+** (chair and band) | sit-to-stand with band, band side leg raise, heel raises, seated band pull-apart, seated chin tuck, seated back extension, seated band curl, one-leg balance, seated band leg press, seated band hamstring curl, seated band ankle press, seated knee lifts, stairs with a rail |
| **Warm-up and cool-down** | march in place, arm circles, chair twist, seated hamstring stretch, ankle circles |

Plus two ready-made sessions in a sensible order, and [`exercises.json`](exercises.json) with every move's name, form cue, body area, equipment and file paths.

## Use one

```html
<img src="https://hammaadworks.github.io/stickfit/animations/svg/push-up.svg" alt="Push-up" width="200">
```

The SVG plays inside a plain `<img>` and stays sharp at any size. Use the GIF where SVG is not allowed (chat apps, email), and the WebP for smooth edges at a small size.

### Customise from the link

Every animation can be recoloured and resized from the URL, either with the player or by opening the SVG directly (or in an `<iframe>` / `<object>`):

```
https://hammaadworks.github.io/stickfit/play.html?move=push-up&color=7ee0b5&bg=transparent&size=240&speed=1.5
```

| Option | Values |
|---|---|
| `move` | any id from the list (player only) |
| `color` | figure colour as hex, e.g. `ff6b6b` |
| `prop` | colour of the band, chair and weights |
| `bg` | `transparent`, `light` or a hex colour |
| `size` | width in pixels |
| `speed` | `0.5` to `2` |
| `glow` | `0` hides the focus glow |
| `embed` | `1` hides the page chrome, for iframes |

Need custom colours inside a plain `<img>`? Open the move on the [website](https://hammaadworks.github.io/stickfit/), set it up, and press **Download SVG**: your choices are baked into the file.

## Credit

The animations are free for any use, personal or commercial, under [CC BY 4.0](LICENSE-ANIMATIONS.md). Please add one line where you use them:

> Animations: stickfit by Hammaad, https://hammaadworks.github.io/stickfit (CC BY 4.0)

## How it works

Each move is a handful of key poses written in JavaScript. A small engine eases between them, solves the arms and legs with two-bone inverse kinematics so feet stay planted and hands stay on the bar, floor, chair or rail, and draws every frame. The same frames become the SVG (SMIL animation, no scripts needed to play), the GIF (ffmpeg) and the WebP (libwebp). Details in [`docs/architecture.md`](docs/architecture.md).

### Build it yourself

Needs Node 20+, `ffmpeg`, `img2webp` (libwebp), ImageMagick and `zip`. No npm packages.

```bash
node build.js            # every move, the website, exercises.json and the zip
node build.js push-up    # just these moves
node build.js --check    # also writes check/<id>.png, key frames side by side for reviewing form
```

### Add a move

1. Add an entry to `exercises/calisthenics.js` or `exercises/gentle.js`: a few poses and the loop times they are reached at. Limbs take angles (`{ u, l }`, 0 = down, 90 = forward, 180 = up) or a target for the hand or foot (`{ to: [x, y], bend }`).
2. Give it a body area and equipment in `exercises/index.js`.
3. Run `node build.js --check <id>` and look at every frame. Correct, safe form comes first.
4. Open a pull request.

## Style rules

- One stick figure, one colour (far-side limbs a shade darker so crossing legs stay readable). Round head, no face, no clothing, no body shape.
- Props in a second colour. A soft glow marks the working limbs; a faint trail follows fast hands and feet.
- No text, logos or watermarks inside any animation.
- Calm tempo, correct form.

## Custom work

Need moves for your app, studio or class, in your colours? [Email me](mailto:hammaad.py@gmail.com?subject=Custom%20stickfit%20animations).

## Licence

Code: [MIT](LICENSE). Animations: [CC BY 4.0](LICENSE-ANIMATIONS.md). Font: Bricolage Grotesque, SIL Open Font License.
