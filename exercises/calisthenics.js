// Calisthenics set. Each exercise: keyframe poses + loop times, or at(u). See src/body.js for angle conventions.
import { G, AY, HY, LIE, band, bandPath, dumbbell, kettlebell, mudgar, pullupBar, plankLine } from './props.js';
import { add } from '../src/body.js';

const C = 'calisthenics';
const STAND = { hip: [58, 68.6], legA: { to: [58, AY] } };
const FRONT_STAND = { hip: [60, 68.6], legA: { to: [64, AY], bend: 1, f: 90, fl: 0.6 }, legB: { to: [56, AY], bend: -1, f: -90, fl: 0.6 } };
// Band pull-apart arms. Front view: hands that reach forward are drawn a little low, so the band stays visible.
export const PULL_APART_IN = { armA: { u: 60, l: 60, su: 0.32, sl: 0.32 }, armB: { u: -60, l: -60, su: 0.32, sl: 0.32 } };
export const PULL_APART_OUT = { armA: { u: 84, l: 84 }, armB: { u: -84, l: -84 } };

// ---- plank family: hands under shoulders, one straight line to the toes ----
const TOE_ANKLE = [22, 103.2];
const PLANK_FOOT = { f: 25 };
function plank(theta, extra = {}) {
  const { hip, t } = plankLine(TOE_ANKLE, theta);
  return { hip, t, legA: { to: TOE_ANKLE, bend: -1, ...PLANK_FOOT }, ...extra };
}
const PLANK_UP = plankLine(TOE_ANKLE, 22);
const HAND = [PLANK_UP.neck[0], HY];

// ---- lying on the back, head to the left ----
const lying = (extra) => ({ hip: [62, LIE], t: -90, headAbs: -65, armA: { u: 92, l: 92 }, ...extra });

// ---- hanging from the bar, seen from the front, wide grip ----
const GRIP = 14;
const hang = (neckY) => ({
  hip: [60, neckY + 30], sw: 6, hw: 3,
  armA: { to: [60 + GRIP, 16], bend: 1 }, armB: { to: [60 - GRIP, 16], bend: -1 },
  legA: { u: 3, l: 1, f: 15, fl: 0.8 }, legB: { u: -3, l: -1, f: -15, fl: 0.8 },
});
const HANG = 43.9, TOP = 18;

export default [
  {
    id: 'band-pull-apart', name: 'Band pull-apart', group: C, view: 'front', dur: 2.6, focus: ['armA', 'armB'],
    cue: 'Arms straight at shoulder height, squeeze shoulder blades, return slowly.',
    keys: [
      { ...FRONT_STAND, ...PULL_APART_IN },
      { ...FRONT_STAND, ...PULL_APART_OUT },
      { ...FRONT_STAND, ...PULL_APART_OUT },
    ],
    times: [0, 0.4, 0.55],
    props: (j) => [band(j.handA, j.handB)],
  },
  {
    id: 'band-face-pull', name: 'Band face pull', group: C, view: 'side', dur: 2.6, focus: ['armA', 'armB'],
    cue: 'Pull the band toward the face, elbows high and wide, hands beside the ears.',
    keys: [
      { hip: [57, 69.4], t: -4, legA: { to: [66, AY] }, legB: { to: [49, AY] }, armA: { u: 96, l: 96 } },
      { hip: [57, 69.4], t: -4, legA: { to: [66, AY] }, legB: { to: [49, AY] }, armA: { u: 90, su: -0.7, l: 168 } },
      { hip: [57, 69.4], t: -4, legA: { to: [66, AY] }, legB: { to: [49, AY] }, armA: { u: 90, su: -0.7, l: 168 } },
    ],
    times: [0, 0.4, 0.55],
    props: (j) => [
      { k: 'cap', a: [106, 18], b: [106, G], r: 1.4, col: 'Pd' },
      band([105, 40], j.handA),
    ],
  },
  {
    id: 'kettlebell-swing', name: 'Kettlebell swing', group: C, view: 'side', dur: 2.0, focus: ['legA', 'legB', 'core'], trail: ['handA'],
    cue: 'Hinge at the hips with a flat back, snap the hips forward, arms just guide the bell.',
    keys: [
      { hip: [49, 74], t: 62, legA: { to: [58, AY] }, armA: { u: -28, l: -28 } },
      { hip: [56, 69], t: -2, legA: { to: [58, AY] }, armA: { u: 92, l: 92 } },
    ],
    times: [0, 0.5],
    props: (j) => kettlebell(j.handA, j.elbowA, 'mid'),
  },
  {
    id: 'mudgar-swing', name: 'Mudgar swing', group: C, view: 'side', dur: 3.0, focus: ['armA', 'armB', 'core'], trail: ['handA'],
    cue: 'Club up in front, let it drop behind the back over the shoulder, pull it back up.',
    keys: [
      { ...STAND, legB: { to: [52, AY] }, legA: { to: [62, AY] }, armA: { u: 25, l: 160 }, club: 180 },
      { ...STAND, legB: { to: [52, AY] }, legA: { to: [62, AY] }, armA: { u: 100, l: 180 }, club: 230 },
      { ...STAND, legB: { to: [52, AY] }, legA: { to: [62, AY] }, armA: { u: 175, l: 185 }, club: 270 },
      { ...STAND, legB: { to: [52, AY] }, legA: { to: [62, AY] }, armA: { u: 170, l: 240 }, club: 355 },
      { ...STAND, legB: { to: [52, AY] }, legA: { to: [62, AY] }, armA: { u: 175, l: 185 }, club: 270 },
      { ...STAND, legB: { to: [52, AY] }, legA: { to: [62, AY] }, armA: { u: 100, l: 180 }, club: 230 },
    ],
    times: [0, 0.12, 0.25, 0.5, 0.75, 0.88],
    props: (j, p) => mudgar(j.handA, p.club, 'front'),
  },
  {
    id: 'pull-up', name: 'Pull-up', group: C, view: 'front', dur: 2.8, noGround: true, focus: ['armA', 'armB', 'core'],
    cue: 'From a straight hang, pull the chest toward the bar until the chin clears it; lower with control.',
    keys: [hang(HANG), hang(HANG), hang(TOP), hang(TOP)],
    times: [0, 0.12, 0.45, 0.6],
    props: () => pullupBar(16),
  },
  {
    id: 'bar-hang', name: 'Bar hang', group: C, view: 'front', dur: 3.2, noGround: true, focus: ['armA', 'armB'],
    cue: 'Hang with straight arms, shoulders gently pulled down, body still.',
    keys: [hang(HANG), hang(HANG - 1.2)],
    times: [0, 0.5],
    props: () => pullupBar(16),
  },
  {
    id: 'top-hold', name: 'Top hold', group: C, view: 'front', dur: 3.2, noGround: true, focus: ['armA', 'armB', 'core'],
    cue: 'Hold the top of the pull-up, chin over the bar, elbows down.',
    keys: [hang(TOP), hang(TOP + 0.8)],
    times: [0, 0.5],
    props: () => pullupBar(16),
  },
  {
    id: 'dumbbell-press', name: 'Dumbbell press', group: C, view: 'front', dur: 2.6, focus: ['armA', 'armB'],
    cue: 'From the shoulders, press both dumbbells straight overhead; lower to the ears.',
    keys: [
      { ...FRONT_STAND, sw: 6, armA: { u: 70, l: 180 }, armB: { u: -70, l: -180 } },
      { ...FRONT_STAND, sw: 6, armA: { u: 160, l: 178 }, armB: { u: -160, l: -178 } },
      { ...FRONT_STAND, sw: 6, armA: { u: 160, l: 178 }, armB: { u: -160, l: -178 } },
    ],
    times: [0, 0.4, 0.52],
    props: (j) => [...dumbbell(j.handA, 90), ...dumbbell(j.handB, 90)],
  },
  {
    id: 'dumbbell-row', name: 'Dumbbell row', group: C, view: 'side', dur: 2.6, focus: ['armA', 'armB'],
    cue: 'Hinge with a flat back, pull the dumbbells to the hips, elbows close to the body.',
    keys: [
      { hip: [46, 73], t: 68, legA: { to: [53, AY] }, armA: { u: 2, l: 2 } },
      { hip: [46, 73], t: 68, legA: { to: [53, AY] }, armA: { u: -115, l: 10 } },
      { hip: [46, 73], t: 68, legA: { to: [53, AY] }, armA: { u: -115, l: 10 } },
    ],
    times: [0, 0.4, 0.52],
    props: (j) => dumbbell(j.handA, 90),
  },
  {
    id: 'curls', name: 'Curls', group: C, view: 'side', dur: 2.4, focus: ['armA'],
    cue: 'Elbows pinned at the sides, curl up, lower slowly. No swinging.',
    keys: [
      { ...STAND, armA: { u: 3, l: 3 } },
      { ...STAND, armA: { u: 6, l: 148 } },
      { ...STAND, armA: { u: 6, l: 148 } },
    ],
    times: [0, 0.4, 0.5],
    props: (j) => dumbbell(j.handA, 90),
  },
  {
    id: 'goblet-squat', name: 'Goblet squat', group: C, view: 'side', dur: 2.8, focus: ['legA', 'legB'],
    cue: 'Weight at the chest, sit down between the heels, chest up, heels down.',
    keys: [
      { hip: [57, 68.8], t: 0, legA: { to: [60, AY] }, armA: { u: 15, l: 165 } },
      { hip: [48, 88], t: 32, legA: { to: [60, AY] }, armA: { u: 45, l: 190 } },
      { hip: [48, 88], t: 32, legA: { to: [60, AY] }, armA: { u: 45, l: 190 } },
    ],
    times: [0, 0.42, 0.55],
    props: (j) => dumbbell(add(j.handA, [1, -2]), 0),
  },
  {
    id: 'glute-bridge', name: 'Glute bridge', group: C, view: 'side', dur: 2.6, focus: ['legA', 'legB', 'core'],
    cue: 'Feet flat, push through the heels, lift the hips until shoulders, hips and knees line up.',
    keys: [
      { ...lying(), legA: { to: [89.5, AY], bend: -1 } },
      { ...lying({ hip: [60.5, 98.4], t: -108 }), legA: { to: [89.5, AY], bend: -1 } },
      { ...lying({ hip: [60.5, 98.4], t: -108 }), legA: { to: [89.5, AY], bend: -1 } },
    ],
    times: [0, 0.4, 0.55],
  },
  {
    id: 'push-up', name: 'Push-up', group: C, view: 'side', dur: 2.4, focus: ['armA', 'armB', 'core'],
    cue: 'Body in one straight line, lower the chest between the hands, elbows angled back.',
    keys: [plank(22, { armA: { to: HAND, bend: 1 } }), plank(8, { armA: { to: HAND, bend: 1 } })],
    times: [0, 0.5],
  },
  {
    id: 'shoulder-taps', name: 'Shoulder taps', group: C, view: 'side', dur: 2.4, focus: ['armA', 'armB', 'core'],
    cue: 'In a high plank, tap the opposite shoulder; keep the hips still.',
    keys: [
      plank(22, { armA: { to: HAND, bend: 1 }, armB: { to: HAND, bend: 1 } }),
      plank(22, { armA: { to: add(PLANK_UP.neck, [2, 5]), bend: 1 }, armB: { to: HAND, bend: 1 } }),
      plank(22, { armA: { to: HAND, bend: 1 }, armB: { to: HAND, bend: 1 } }),
      plank(22, { armA: { to: HAND, bend: 1 }, armB: { to: add(PLANK_UP.neck, [2, 5]), bend: 1 } }),
    ],
    times: [0, 0.25, 0.5, 0.75],
  },
  {
    id: 'mountain-climbers', name: 'Mountain climbers', group: C, view: 'side', dur: 1.2, focus: ['legA', 'legB', 'core'], trail: ['kneeA', 'kneeB'],
    cue: 'High plank, drive one knee to the chest, switch; hips stay level.',
    keys: [
      plank(22, { armA: { to: HAND, bend: 1 }, legA: { to: [67, 98], bend: -1, f: 40 }, legB: { to: TOE_ANKLE, bend: -1, ...PLANK_FOOT } }),
      plank(22, { armA: { to: HAND, bend: 1 }, legA: { to: TOE_ANKLE, bend: -1, ...PLANK_FOOT }, legB: { to: [67, 98], bend: -1, f: 40 } }),
    ],
    times: [0, 0.5],
  },
  {
    id: 'leg-raises', name: 'Leg raises', group: C, view: 'side', dur: 2.8, focus: ['legA', 'core'], trail: ['ankleA'],
    cue: 'Lower back pressed down, raise straight legs to vertical, lower without touching the floor.',
    keys: [
      lying({ legA: { u: 95, l: 95, f: 185 } }),
      lying({ legA: { u: 178, l: 178, f: 268 } }),
      lying({ legA: { u: 178, l: 178, f: 268 } }),
    ],
    times: [0, 0.45, 0.55],
  },
  {
    id: 'fist-plank', name: 'Fist plank', group: C, view: 'side', dur: 3.2, focus: ['core'],
    cue: 'Forearms down with fists, elbows under shoulders, body straight from head to heels.',
    keys: [
      plank(8.8, { armA: { u: 0, l: 90 } }),
      plank(9.2, { armA: { u: 0, l: 90 } }),
    ],
    times: [0, 0.5],
    props: (j) => [{ k: 'dot', c: j.handA, r: 2.9, col: 'Y', layer: 'front' }],
  },
  {
    id: 'hollow-hold', name: 'Hollow hold', group: C, view: 'side', dur: 3.2, focus: ['core'],
    cue: 'Lower back on the floor, shoulders and legs lifted, arms by the ears.',
    keys: [
      { hip: [62, LIE], t: -70, tilt: 12, armA: { u: -110, l: -110 }, legA: { u: 110, l: 110, f: 200 } },
      { hip: [62, LIE], t: -72, tilt: 12, armA: { u: -112, l: -112 }, legA: { u: 108, l: 108, f: 198 } },
    ],
    times: [0, 0.5],
  },
  {
    id: 'burpees', name: 'Burpees', group: C, view: 'side', dur: 3.6, focus: ['legA', 'legB', 'armA', 'armB', 'core'],
    cue: 'Squat, hands down, jump the feet back to a plank, jump them in, stand and jump.',
    keys: [
      { hip: [58, 68.6], t: 0, armA: { u: 4, l: 6 }, legA: { to: [58, AY], f: 90 } },
      { hip: [50, 96], t: 55, armA: { u: 2, l: 2 }, legA: { to: [58, AY], f: 90 } },
      { hip: [48.2, 90.7], t: 68, armA: { u: 0, l: 0 }, legA: { to: [13, 103.4], f: 25 } },
      { hip: [48.2, 90.7], t: 68, armA: { u: 0, l: 0 }, legA: { to: [13, 103.4], f: 25 } },
      { hip: [50, 96], t: 55, armA: { u: 2, l: 2 }, legA: { to: [58, AY], f: 90 } },
      { hip: [58, 68.6], t: 0, armA: { u: 4, l: 6 }, legA: { to: [58, AY], f: 90 } },
      { hip: [58, 63], t: -2, armA: { u: 176, l: 178 }, legA: { to: [58, AY - 5.5], f: 40 } },
      { hip: [58, 68.6], t: 0, armA: { u: 4, l: 6 }, legA: { to: [58, AY], f: 90 } },
    ],
    times: [0, 0.14, 0.27, 0.36, 0.49, 0.62, 0.74, 0.86],
  },
  {
    id: 'band-punches', name: 'Band punches', group: C, view: 'side', dur: 1.4, focus: ['armA', 'armB'], trail: ['handA', 'handB'],
    cue: 'Band behind the back, punch straight out one arm at a time, the other hand guards the chin.',
    keys: [
      { hip: [52, 69.2], t: 4, legA: { to: [60, AY] }, legB: { to: [44, AY] }, armA: { to: [82, 41], bend: 1 }, armB: { to: [63, 33], bend: 1 } },
      { hip: [52, 69.2], t: 4, legA: { to: [60, AY] }, legB: { to: [44, AY] }, armA: { to: [63, 33], bend: 1 }, armB: { to: [82, 41], bend: 1 } },
    ],
    times: [0, 0.5],
    props: (j) => [bandPath([j.handA, add(j.neck, [-4, 6]), j.handB], 'back')],
  },
];
