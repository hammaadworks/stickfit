// Gentle strength: gentle, chair-supported, band-first moves for adults over 50, plus warm-up and cool-down.
import { G, AY, band, chairSide, chairFront, chairSupportSide } from './props.js';
import { add, dir, mul } from '../src/body.js';
import { PULL_APART_IN, PULL_APART_OUT } from './calisthenics.js';

const P = 'gentle';
const W = 'mobility';
const TAU = Math.PI * 2;
const HEEL_TOE = [68, 107.5];
const ease3 = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

// Seated on a side-view chair (chairSide(28)), facing +x, right foot planted.
const SEAT = { hip: [42, 88.5], t: 0, legB: { to: [62, AY] }, armA: { u: 25, l: 75 } };
const RESTING_ARMS = { armA: { u: 25, l: 75 }, armB: { u: 25, l: 75 } };
// Seated back extension: sitting back against the chair, arms crossed on the chest; t = torso lean, tilt = head.
// Arms folded: the upper arm hangs beside the trunk (su 0.7: tucked in, elbow at chest height), the forearm crosses the chest toward the viewer (foreshortened,
// sl 0.5); limb angles are absolute and the trunk's down direction is -t, so both turn with the trunk.
const BACK_HIP = [39.5, 88.5];
const backExt = (t, tilt) => ({ hip: BACK_HIP, t, tilt, legA: { to: [64, AY] }, armA: { u: 12 - t, su: 0.7, l: 100 - t, sl: 0.5 } });
// Seated, seen from the front, on chairFront(60).
const FRONT_SEAT = {
  hip: [60, 84],
  legA: { u: 60, su: 0.45, l: 0, f: 90, fl: 0.6 },
  legB: { u: -60, su: 0.45, l: 0, f: -90, fl: 0.6 },
};
const FRONT_STAND = { hip: [60, 68.6], legA: { to: [64, AY], bend: 1, f: 90, fl: 0.6 }, legB: { to: [56, AY], bend: -1, f: -90, fl: 0.6 } };

// A point on the sole, for a band looped around the foot.
const sole = (j, p) => add(add(j.ankleA, mul(dir(p.legA.f), 2.5)), mul(dir(p.legA.f - 90), 2.3));
// A short band cuff across the thighs, just above the knees.
const thighCuff = (j) => {
  const m = add(j.hipA, mul([j.kneeA[0] - j.hipA[0], j.kneeA[1] - j.hipA[1]], 0.78));
  const n = [-(j.kneeA[1] - j.hipA[1]) / 20, (j.kneeA[0] - j.hipA[0]) / 20];
  return { k: 'cap', a: add(m, mul(n, 3.2)), b: add(m, mul(n, -3.2)), r: 1.3, col: 'P', layer: 'front' };
};

// Stairs: two steps up to the right, and a rail parallel to them.
const railY = (x) => 69.6 - 0.545 * (x - 46);
const STAIRS = [
  { k: 'path', pts: [[4, G], [58, G], [58, 98], [80, 98], [80, 86], [116, 86]], r: 0.9, col: 'Pd' },
  { k: 'cap', a: [40, railY(40)], b: [114, railY(114)], r: 1.1, col: 'P' },
  { k: 'cap', a: [50, G], b: [50, railY(50)], r: 0.9, col: 'Pd' },
  { k: 'cap', a: [102, 86], b: [102, railY(102)], r: 0.9, col: 'Pd' },
];
const stairPose = (hip, t, a, b, railX) => ({ hip, t, legA: { to: a }, legB: { to: b }, armA: { to: [railX, railY(railX)], bend: 1 }, armB: { u: 4, l: 10 } });

export default [
  {
    id: 'sit-to-stand-band', name: 'Sit-to-stand with band', group: P, view: 'side', dur: 4.0, focus: ['legA', 'legB'],
    cue: 'Band above the knees, push knees gently out, lean forward, stand up tall; sit back down slowly.',
    keys: [
      { hip: [42, 88.5], t: 8, legA: { to: [62, AY] }, armA: { u: 75, l: 75 } },
      { hip: [42, 88.5], t: 8, legA: { to: [62, AY] }, armA: { u: 75, l: 75 } },
      { hip: [46, 87.5], t: 40, legA: { to: [62, AY] }, armA: { u: 88, l: 88 } },
      { hip: [60, 68.8], t: 0, legA: { to: [62, AY] }, armA: { u: 80, l: 80 } },
      { hip: [60, 68.8], t: 0, legA: { to: [62, AY] }, armA: { u: 80, l: 80 } },
      { hip: [46, 87.5], t: 40, legA: { to: [62, AY] }, armA: { u: 88, l: 88 } },
    ],
    times: [0, 0.1, 0.27, 0.42, 0.55, 0.8],
    props: (j) => [...chairSide(28), thighCuff(j)],
  },
  {
    id: 'band-side-leg-raise', name: 'Band side leg raise (chair)', group: P, view: 'front', dur: 3.0, focus: ['legA'],
    cue: 'Hold the chair, stand tall, lift the leg out to the side against the band, lower slowly.',
    keys: [
      { hip: [62, 68.6], armA: { to: [68, 65], bend: -1 }, armB: { to: [43, 62.5], bend: 1 }, legA: { u: 3, l: 3, f: 90, fl: 0.6 }, legB: { to: [58.5, AY], bend: -1, f: -90, fl: 0.6 } },
      { hip: [62, 68.6], armA: { to: [68, 65], bend: -1 }, armB: { to: [43, 62.5], bend: 1 }, legA: { u: 35, l: 35, f: 120, fl: 0.6 }, legB: { to: [58.5, AY], bend: -1, f: -90, fl: 0.6 } },
      { hip: [62, 68.6], armA: { to: [68, 65], bend: -1 }, armB: { to: [43, 62.5], bend: 1 }, legA: { u: 35, l: 35, f: 120, fl: 0.6 }, legB: { to: [58.5, AY], bend: -1, f: -90, fl: 0.6 } },
    ],
    times: [0, 0.38, 0.55],
    props: (j) => [...chairFront(30, 63), band(add(j.ankleA, [0, -3]), add(j.ankleB, [0, -3]))],
  },
  {
    id: 'seated-band-pull-apart', name: 'Seated band pull-apart', group: P, view: 'front', dur: 3.0, focus: ['armA', 'armB'],
    cue: 'Sit tall, arms straight at shoulder height, open the band wide, return slowly.',
    keys: [
      { ...FRONT_SEAT, ...PULL_APART_IN },
      { ...FRONT_SEAT, ...PULL_APART_OUT },
      { ...FRONT_SEAT, ...PULL_APART_OUT },
    ],
    times: [0, 0.4, 0.55],
    props: (j) => [...chairFront(60), band(j.handA, j.handB)],
  },
  {
    id: 'seated-chin-tuck', name: 'Seated chin tuck', group: P, view: 'side', dur: 8.0, focus: ['head'], trail: ['head'],
    cue: 'Sit tall, eyes level, slide the chin straight back (a double chin), hold 5 seconds, relax.',
    // From a head poked forward (tilt) to the head drawn back over the spine (chin), held.
    keys: [
      { ...SEAT, ...RESTING_ARMS, legA: { to: [62, AY] }, tilt: 34, chin: 0 },
      { ...SEAT, ...RESTING_ARMS, legA: { to: [62, AY] }, tilt: 0, chin: 2.2 },
      { ...SEAT, ...RESTING_ARMS, legA: { to: [62, AY] }, tilt: 0, chin: 2.2 },
    ],
    times: [0, 0.18, 0.8], // the hold lasts 5 s, as the cue says
    props: () => chairSide(28),
  },
  {
    id: 'seated-back-extension', name: 'Seated back extension', group: P, view: 'side', dur: 6.0, focus: ['core', 'head'],
    cue: 'Sit back in a firm chair, arms crossed on the chest, gently lean the upper back over the chair top and look a little up; hold 3 seconds, sit tall again.',
    keys: [
      backExt(6, 4),
      backExt(-20, -4),
      backExt(-20, -4),
    ],
    times: [0, 0.25, 0.75], // the hold lasts 3 s, as the cue says
    // a low chair back, so the upper back leans over its top
    props: () => chairSide(31, 73),
  },
  {
    id: 'seated-band-curl', name: 'Seated band curl', group: P, view: 'side', dur: 2.8, focus: ['armA'],
    cue: 'Band under the feet, elbows at the sides, curl up, lower slowly.',
    keys: [
      { ...SEAT, legA: { to: [62, AY] }, armA: { u: 5, l: 5 } },
      { ...SEAT, legA: { to: [62, AY] }, armA: { u: 8, l: 145 } },
      { ...SEAT, legA: { to: [62, AY] }, armA: { u: 8, l: 145 } },
    ],
    times: [0, 0.4, 0.52],
    props: (j) => [...chairSide(28), band(add(j.ankleA, [3, 2]), j.handA, 'mid')],
  },
  {
    id: 'one-leg-balance', name: 'One-leg balance (chair)', group: P, view: 'side', dur: 4.0, focus: ['legB', 'core'],
    cue: 'One hand on the chair, lift one foot a little, stand tall and steady, then switch.',
    keys: [
      { hip: [64, 68.6], armA: { to: [79, 62.5], bend: 1 }, armB: { u: 4, l: 8 }, legA: { to: [66, AY] }, legB: { to: [63, AY] } },
      { hip: [64, 68.6], armA: { to: [79, 62.5], bend: 1 }, armB: { u: 4, l: 8 }, legA: { to: [69, 96], f: 80 }, legB: { to: [63, AY] } },
      { hip: [64, 68.6], armA: { to: [79, 62.5], bend: 1 }, armB: { u: 4, l: 8 }, legA: { to: [69, 96], f: 80 }, legB: { to: [63, AY] } },
    ],
    times: [0, 0.2, 0.8],
    props: () => chairSupportSide(79, 63),
  },
  {
    id: 'chair-heel-raise', name: 'Heel raises (chair)', group: P, view: 'side', dur: 3.2, focus: ['legA', 'legB'],
    cue: 'Hold the chair, rise slowly onto the toes, pause at the top, lower the heels with control.',
    // The toe stays planted at TOE; the heel lifts by turning the foot about it, and the body rises with the ankle.
    at: (u) => {
      const k = ease3(u < 0.35 ? u / 0.35 : u < 0.55 ? 1 : u < 0.9 ? 1 - (u - 0.55) / 0.35 : 0);
      const f = 90 - 60 * k;
      const ankle = [HEEL_TOE[0] - 5 * Math.sin((f * Math.PI) / 180), HEEL_TOE[1] - 5 * Math.cos((f * Math.PI) / 180)];
      return {
        hip: [ankle[0] + 1, ankle[1] - 38.9], armA: { to: [79, 59.5], bend: 1 }, armB: { u: 4, l: 8 }, legA: { to: ankle, f },
      };
    },
    props: () => chairSupportSide(79, 60),
  },
  {
    id: 'seated-band-leg-press', name: 'Seated band leg press', group: P, view: 'side', dur: 3.0, focus: ['legA'],
    cue: 'Band around the foot, hands at the chest, press the leg out straight, bend back slowly.',
    keys: [
      { ...SEAT, t: -5, armA: { to: [54, 70], bend: 1 }, legA: { to: [58, 90], f: 150 } },
      { ...SEAT, t: -5, armA: { to: [54, 70], bend: 1 }, legA: { to: [79, 87], f: 172 } },
      { ...SEAT, t: -5, armA: { to: [54, 70], bend: 1 }, legA: { to: [79, 87], f: 172 } },
    ],
    times: [0, 0.4, 0.52],
    props: (j, p) => [...chairSide(28), band(j.handA, sole(j, p))],
  },
  {
    id: 'seated-band-hamstring-curl', name: 'Seated band hamstring curl', group: P, view: 'side', dur: 3.0, focus: ['legA'],
    cue: 'Band tied in front around the ankle, pull the heel back under the chair, return slowly.',
    keys: [
      { ...SEAT, ...RESTING_ARMS, legA: { to: [78, 100], f: 110 } },
      { ...SEAT, ...RESTING_ARMS, legA: { to: [52, 106], f: 100 } },
      { ...SEAT, ...RESTING_ARMS, legA: { to: [52, 106], f: 100 } },
    ],
    times: [0, 0.4, 0.52],
    props: (j) => [...chairSide(28), { k: 'cap', a: [105, G], b: [105, 97], r: 1.6, col: 'Pd' }, band([104, 101], j.ankleA)],
  },
  {
    id: 'seated-band-ankle-press', name: 'Seated band ankle press', group: P, view: 'side', dur: 2.6, focus: ['legA'], trail: ['toeA'],
    cue: 'Leg out, band around the ball of the foot, point the toes away like pressing a pedal, return.',
    keys: [
      { ...SEAT, armA: { to: [56, 72], bend: 1 }, legA: { to: [80, 94], f: 165 } },
      { ...SEAT, armA: { to: [56, 72], bend: 1 }, legA: { to: [80, 94], f: 75 } },
      { ...SEAT, armA: { to: [56, 72], bend: 1 }, legA: { to: [80, 94], f: 75 } },
    ],
    times: [0, 0.4, 0.52],
    props: (j) => [...chairSide(28), band(j.handA, j.toeA)],
  },
  {
    id: 'seated-knee-lifts', name: 'Seated knee lifts', group: P, view: 'side', dur: 3.0, focus: ['legA', 'legB'],
    cue: 'Sit tall, lift one knee, lower, then the other.',
    keys: [
      { ...SEAT, ...RESTING_ARMS, legA: { to: [62, AY] }, legB: { to: [62, AY] } },
      { ...SEAT, ...RESTING_ARMS, legA: { to: [65, 95] }, legB: { to: [62, AY] } },
      { ...SEAT, ...RESTING_ARMS, legA: { to: [62, AY] }, legB: { to: [62, AY] } },
      { ...SEAT, ...RESTING_ARMS, legA: { to: [62, AY] }, legB: { to: [65, 95] } },
    ],
    times: [0, 0.25, 0.5, 0.75],
    props: () => chairSide(28),
  },
  {
    id: 'stairs-with-rail', name: 'Stairs with a rail', group: P, view: 'side', dur: 4.4, focus: ['legA', 'legB'], noGround: true,
    cue: 'Hold the rail, step up with one foot, bring the other up, step down the same way.',
    keys: [
      stairPose([46, 68.6], 0, [47, AY], [45, AY], 60),
      stairPose([52, 69], 6, [64, 95.5], [47, AY], 66),
      stairPose([65, 56.8], 0, [66, 95.5], [64, 95.5], 78),
      stairPose([65, 56.8], 0, [66, 95.5], [64, 95.5], 78),
      stairPose([55, 69], 4, [64, 95.5], [48, AY], 68),
    ],
    times: [0, 0.2, 0.4, 0.55, 0.75],
    props: () => STAIRS,
  },
  {
    id: 'march-in-place', name: 'March in place', group: W, view: 'side', dur: 1.6, focus: ['legA', 'legB'],
    cue: 'Lift the knees in turn, swing the opposite arm, stand tall.',
    keys: [
      { hip: [58, 68.6], legA: { to: [63, 93], f: 70 }, legB: { to: [57, AY] }, armA: { u: -25, l: -15 }, armB: { u: 35, l: 70 } },
      { hip: [58, 68.6], legA: { to: [57, AY] }, legB: { to: [63, 93], f: 70 }, armA: { u: 35, l: 70 }, armB: { u: -25, l: -15 } },
    ],
    times: [0, 0.5],
  },
  {
    id: 'arm-circles', name: 'Arm circles', group: W, view: 'front', dur: 2.0, focus: ['armA', 'armB'], trail: ['handA', 'handB'],
    cue: 'Arms out at shoulder height, small smooth circles.',
    at: (u) => {
      const s = Math.sin(u * TAU), c = Math.cos(u * TAU), k = 0.93 + 0.07 * c;
      return { ...FRONT_STAND, armA: { u: 90 + 12 * s, l: 90 + 12 * s, su: k, sl: k }, armB: { u: -90 - 12 * s, l: -90 - 12 * s, su: k, sl: k } };
    },
  },
  {
    id: 'chair-twist', name: 'Chair twist', group: W, view: 'front', dur: 4.0, focus: ['core'],
    cue: 'Sit tall, one hand on the opposite knee, the other on the chair back, turn gently; switch sides.',
    keys: [
      { ...FRONT_SEAT, sw: 7, armA: { to: [56, 62], bend: -1 }, armB: { to: [64, 62], bend: 1 } },
      { ...FRONT_SEAT, sw: 4, tilt: 4, armA: { to: [73, 70], bend: -1 }, armB: { to: [66, 80], bend: 1 } },
      { ...FRONT_SEAT, sw: 4, tilt: 4, armA: { to: [73, 70], bend: -1 }, armB: { to: [66, 80], bend: 1 } },
      { ...FRONT_SEAT, sw: 7, armA: { to: [56, 62], bend: -1 }, armB: { to: [64, 62], bend: 1 } },
      { ...FRONT_SEAT, sw: 4, tilt: -4, armA: { to: [54, 80], bend: -1 }, armB: { to: [47, 70], bend: 1 } },
      { ...FRONT_SEAT, sw: 4, tilt: -4, armA: { to: [54, 80], bend: -1 }, armB: { to: [47, 70], bend: 1 } },
    ],
    times: [0, 0.15, 0.35, 0.5, 0.65, 0.85],
    props: () => chairFront(60),
  },
  {
    id: 'seated-hamstring-stretch', name: 'Seated hamstring stretch', group: W, view: 'side', dur: 5.0, focus: ['legA'],
    cue: 'At the chair edge, one leg straight with the heel down, lean forward from the hips with a long back.',
    keys: [
      { hip: [46, 88.5], t: 0, legA: { to: [80.5, 107.2], f: 175 }, legB: { to: [62, AY] }, armA: { to: [53, 87.5], bend: 1 } },
      { hip: [46, 88.5], t: 32, legA: { to: [80.5, 107.2], f: 175 }, legB: { to: [62, AY] }, armA: { to: [68, 97.5], bend: 1 } },
      { hip: [46, 88.5], t: 32, legA: { to: [80.5, 107.2], f: 175 }, legB: { to: [62, AY] }, armA: { to: [68, 97.5], bend: 1 } },
    ],
    times: [0, 0.3, 0.75],
    props: () => chairSide(30),
  },
  {
    id: 'ankle-circles', name: 'Ankle circles', group: W, view: 'side', dur: 2.4, focus: ['legA'], trail: ['toeA'],
    cue: 'Seated, one leg out, draw slow circles with the toes.',
    at: (u) => ({
      ...SEAT, legA: { to: [74, 96], f: 120 + 40 * Math.sin(u * TAU), fl: 0.85 + 0.15 * Math.cos(u * TAU) },
    }),
    props: () => chairSide(28),
  },
];
