# Decisions

*Live decisions with their why. Newest first.*

## 2026-12-19: going public as stickfit

- **Name: stickfit**, hosted free on GitHub Pages at hammaadworks.github.io/stickfit, so anyone can link the files directly.
- **Licence: MIT for code, CC BY 4.0 for animations.** Free for any use, including commercial, but every use credits me and links back: that is how this grows my name.
- **Customisable from the URL.** Colours are CSS variables inside each SVG; a tiny script in the SVG reads `?color=&prop=&bg=&size=&speed=&glow=` when it is opened directly or embedded. Inside a plain `<img>` scripts never run, so the website also bakes your choices into a downloaded SVG. `play.html` is the shareable, iframe-friendly player.
- **Front view for the bar moves** (pull-up, bar hang, top hold): a wide grip reads far better head-on.
- **No "dead" in names:** the dead hang is the **bar hang**.
- **Better looking without breaking modesty:** soft floor shadow, a glow on the working limbs, faint motion trails on fast hands and feet, a gradient background. Still one stick figure.
- **The site sorts moves by body area**, filters by set, area and equipment, and has two ready-made sessions in workout order. Every move has a deep link (`#push-up`) so it can be shared.
- **Gentle set: one more standing move, heel raises with the chair** (calves and ankles, for walking and fall prevention). The session now runs standing first (sit-to-stand, side leg raise, heel raises, balance, stairs), then seated (pull-aparts, curls, leg press, hamstring curl, ankle press, knee lifts), then the seated stretch, so my parents sit down once and stay down. In the heel raise the toe stays planted and the foot pivots on it.
- **Darebee checked:** their material is CC BY-NC-ND (no changes, no commercial use), so I take nothing from it.
- **Ways this pays back:** credit links (CC BY), GitHub stars, a "custom animations" email for apps, studios and classes, and `exercises.json` so developers build on it.

## 2026-12-18: first build

- **Why this project:** I want demo animations for my own and my parents' workouts that are halal and modest (no shirtless or tight-clothed 3D models), animated only, nothing copied, and free for others. Inspired only by the idea of a yellow stick-figure channel I like; nothing is taken from it.
- **Approach: pose keyframes in code, rendered by my own code.** Two-bone IK keeps contacts honest (feet planted, hands on bar or floor); one source makes SVG, GIF and WebP identical. No npm dependencies, so contributors need only Node, ffmpeg and img2webp. Chosen over hand-drawn frames (not editable, not consistent) and over video or AI generation (heavy, unpredictable form, licence questions).
- **SVG uses SMIL `<animate>`**, not CSS or JS, so it plays inside a plain `<img>` (GitHub, Obsidian, most apps).
- **Dark rounded background baked in**, so yellow keeps its contrast on light pages.
- **Far-side limbs a darker yellow** in side view: still one colour family, but the figure reads when legs cross.
- **Output folder is `animations/`**, not `dist/`: the files are the product and must be tracked, and my global gitignore ignores `dist/`.
- **The gentle set is seated or chair-supported wherever possible** (pull-apart and curls seated; balance, side leg raise and stairs with a hand on chair or rail).
- **Posture pair for parents (2026-12-21): seated chin tuck + seated back extension**, after the pull-apart in the gentle session. The chin tuck needed a new pose field, `chin` (the head drawn straight back over the spine, a touch down, not tilted); it starts from a head poked forward so the change reads at small sizes, with a glow and trail on the head. The back extension uses a low chair back (`chairSide(x0, backTop)`) so the upper back visibly leans over its top; the head stays nearly in line (safer for older necks).

## Known compromises

- The torso is one straight bone, so the seated back extension shows a lean back over the chair top, not a curve through the upper spine; the cue says "upper back".
- Front views flatten depth: band pull-aparts draw the hands slightly low when they reach forward so the band stays visible; the chair twist is shown by hand placement (one hand on the chair side, one on the opposite thigh) since rotation cannot be seen head-on.
- Side views hide the far arm behind the near one when both move together.
- Mountain climbers and burpees pass through a brief mid-switch frame where both legs are bent; in motion it reads as the switch.

## Open

- A sponsor or "buy me a coffee" link, once I pick the account.
