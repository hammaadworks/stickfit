#!/usr/bin/env node
// Build every exercise: animations/svg/<id>.svg (animated), animations/gif/<id>.gif, animations/webp/<id>.webp, and index.html.
// Usage: node build.js [--check] [id ...]
//   --check  also writes check/<id>.png, a strip of key frames for reviewing form.
// Needs ffmpeg (GIF) and img2webp (WebP, from libwebp) on PATH.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { framePrims } from './src/anim.js';
import { toSvg, raster, png } from './src/render.js';
import { EXERCISES, GROUPS, PROGRAMS, AREAS } from './exercises/index.js';

const FPS = 25, PX = 320, CHECK_PX = 240;
const args = process.argv.slice(2);
const check = args.includes('--check');
const only = args.filter((a) => !a.startsWith('--'));
const todo = only.length ? EXERCISES.filter((e) => only.includes(e.id)) : EXERCISES;
if (only.length && todo.length !== only.length) throw new Error('Unknown id in: ' + only.join(', '));

const tmp = path.resolve('.build/frames');
const need = ['ffmpeg', 'img2webp', 'magick', 'zip'].filter((t) => { try { execFileSync('which', [t], { stdio: 'ignore' }); return false; } catch { return true; } });
if (need.length) throw new Error('Missing tools on PATH: ' + need.join(', '));
for (const d of ['animations/svg', 'animations/gif', 'animations/webp', 'check', '.build/frames']) fs.mkdirSync(d, { recursive: true });

function frameFiles(ex, us, px, prefix) {
  return us.map((u, i) => {
    const f = path.join(tmp, `${prefix}${String(i).padStart(3, '0')}.png`);
    fs.writeFileSync(f, png(raster(framePrims(ex, u), px), px));
    return f;
  });
}

for (const ex of todo) {
  const n = Math.round(ex.dur * FPS);
  const us = Array.from({ length: n }, (_, i) => i / n);
  const frames = us.map((u) => framePrims(ex, u));
  frames.forEach((f, i) => {
    if (f.length !== frames[0].length) throw new Error(`${ex.id}: frame ${i} changes the primitive count`);
  });
  fs.writeFileSync(`animations/svg/${ex.id}.svg`, toSvg(frames, ex.dur, ex.name));

  for (const f of fs.readdirSync(tmp)) fs.unlinkSync(path.join(tmp, f));
  const files = frameFiles(ex, us, PX, 'f');
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(tmp, 'f%03d.png'),
    '-vf', 'split[a][b];[a]palettegen=max_colors=48:reserve_transparent=0[p];[b][p]paletteuse=dither=none',
    '-loop', '0', `animations/gif/${ex.id}.gif`]);
  execFileSync('img2webp', ['-loop', '0', '-mixed', '-d', String(Math.round(1000 / FPS)), ...files, '-o', `animations/webp/${ex.id}.webp`], { stdio: 'ignore' });

  if (check) {
    const marks = ex.times ? ex.times.flatMap((t, i) => [t, (t + (ex.times[i + 1] ?? 1)) / 2]) : [0, 1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6];
    const sheet = frameFiles(ex, marks, CHECK_PX, 'c');
    execFileSync('magick', ['montage', ...sheet, '-tile', `${sheet.length}x1`, '-geometry', '+2+2', '-background', '#000', `check/${ex.id}.png`]);
  }
  console.log('built', ex.id);
}

// On a full build, remove files of moves that no longer exist, so they never ship.
if (!only.length) {
  const live = new Set(EXERCISES.map((e) => e.id));
  for (const dir of ['animations/svg', 'animations/gif', 'animations/webp', 'check']) {
    for (const f of fs.readdirSync(dir)) if (!live.has(f.replace(/\.[a-z]+$/, ''))) fs.unlinkSync(path.join(dir, f));
  }
}

// ---------- site ----------
const SITE = 'https://hammaadworks.github.io/stickfit';
const REPO = 'https://github.com/hammaadworks/stickfit';
const EMAIL = 'hammaad.py@gmail.com';
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const groupName = Object.fromEntries(GROUPS.map((g) => [g.id, g.name]));
const files = (id) => ({ svg: `animations/svg/${id}.svg`, gif: `animations/gif/${id}.gif`, webp: `animations/webp/${id}.webp` });
const moves = EXERCISES.map((e) => ({ id: e.id, name: e.name, group: e.group, groupName: groupName[e.group], area: e.area, equipment: e.equipment, cue: e.cue, files: files(e.id) }));

// Moves sorted by body area, then name, so the grid reads in a sensible order.
const sorted = [...moves].sort((a, b) => AREAS.indexOf(a.area) - AREAS.indexOf(b.area) || a.name.localeCompare(b.name));
const cards = sorted.map((m) => `        <a class="tile" href="#${m.id}" data-id="${m.id}">
          <img src="${m.files.svg}" alt="${esc(m.name)} animation" width="320" height="320" loading="lazy">
          <div><strong>${esc(m.name)}</strong><span>${esc(m.area)} · ${esc(m.equipment.join(', '))}</span></div>
        </a>`).join('\n');
const byId = Object.fromEntries(moves.map((m) => [m.id, m]));
const programs = PROGRAMS.map((p) => `          <div class="program">
            <h3>${esc(p.name)}</h3>
            <p>${esc(p.about)}</p>
            <ol>
${p.moves.map((id) => `              <li><a href="#${id}"><img src="${byId[id].files.svg}" alt="" width="48" height="48" loading="lazy"><span>${esc(byId[id].name)}</span></a></li>`).join('\n')}
            </ol>
          </div>`).join('\n');
const equipment = [...new Set(moves.flatMap((m) => m.equipment))].sort((a, b) => (a === 'Bodyweight' ? -1 : b === 'Bodyweight' ? 1 : a.localeCompare(b)));
const option = (v) => `<option>${esc(v)}</option>`;

const data = { version: 1, site: SITE, license: { code: 'MIT', animations: 'CC-BY-4.0' }, credit: `Animations: stickfit by Hammaad, ${SITE} (CC BY 4.0)`,
  params: { color: 'hex figure colour', prop: 'hex prop colour', bg: 'transparent | light | hex', size: 'px', speed: '0.5-2', glow: '0 to hide' },
  groups: GROUPS, programs: PROGRAMS, moves };
fs.writeFileSync('exercises.json', JSON.stringify(data, null, 2) + '\n');

// Everything in one download.
fs.rmSync('stickfit-animations.zip', { force: true });
execFileSync('zip', ['-qr', 'stickfit-animations.zip', 'animations', 'exercises.json', 'LICENSE', 'LICENSE-ANIMATIONS.md']);
const zipMb = (fs.statSync('stickfit-animations.zip').size / 1e6).toFixed(1);

// Social preview: six key frames on one card; favicon: a still frame of the figure mid-jump.
fs.mkdirSync('assets', { recursive: true });
for (const f of fs.readdirSync(tmp)) fs.unlinkSync(path.join(tmp, f));
const POSTER = [['burpees', 0.74], ['pull-up', 0.5], ['kettlebell-swing', 0.5], ['push-up', 0.5], ['sit-to-stand-band', 0.5], ['mudgar-swing', 0.5]];
const posterFiles = POSTER.map(([id, u], i) => {
  const f = path.join(tmp, `og${i}.png`);
  fs.writeFileSync(f, png(raster(framePrims(EXERCISES.find((e) => e.id === id), u), 200), 200));
  return f;
});
execFileSync('magick', ['montage', ...posterFiles, '-tile', '6x1', '-geometry', '+0+0', path.join(tmp, 'strip.png')]);
execFileSync('magick', ['-size', '1200x630', 'xc:#0e0f12', path.join(tmp, 'strip.png'), '-gravity', 'center', '-composite', 'assets/og.png']);
const jump = framePrims(EXERCISES.find((e) => e.id === 'burpees'), 0.74).filter((q) => q.col === 'Y' && !q.fx);
fs.writeFileSync('assets/favicon.svg', toSvg([jump], 1, 'stickfit').replace(/<script>.*<\/script>/, ''));

const html = fs.readFileSync('src/gallery.html', 'utf8')
  .replaceAll('{{SITE}}', SITE).replaceAll('{{REPO}}', REPO).replaceAll('{{EMAIL}}', EMAIL)
  .replaceAll('{{COUNT}}', String(moves.length)).replace('{{ZIP_MB}}', zipMb)
  .replace('{{CARDS}}', () => cards).replace('{{PROGRAMS}}', () => programs)
  .replace('{{AREA_OPTIONS}}', () => AREAS.map(option).join('')).replace('{{EQUIP_OPTIONS}}', () => equipment.map(option).join(''))
  .replace('{{DATA}}', () => JSON.stringify({ moves }).replace(/</g, '\\u003c'));
fs.writeFileSync('index.html', html);
console.log(`site: ${moves.length} moves, zip ${zipMb} MB`);
