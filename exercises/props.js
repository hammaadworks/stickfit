// Props and shared positions. Props are drawn in the second colour (P bright, Pd dim for furniture).
import { dir, add, mul, sub, unit } from '../src/body.js';

export const G = 110;        // ground line
export const AY = 107.5;     // ankle height with the foot flat on the ground
export const HY = 107.7;     // hand height with the palm on the ground
export const LIE = 107.7;    // torso centre line when lying on the floor

const cap = (a, b, r, col, layer) => ({ k: 'cap', a, b, r, col, layer });

export const band = (a, b, layer = 'front') => cap(a, b, 0.8, 'P', layer);
export const bandPath = (pts, layer = 'front') => ({ k: 'path', pts, r: 0.8, col: 'P', layer });

// A dumbbell centred on c, handle along `axis` (limb-angle convention).
export function dumbbell(c, axis, layer = 'front') {
  const u = dir(axis), n = dir(axis + 90);
  const e1 = add(c, mul(u, 4)), e2 = add(c, mul(u, -4));
  return [
    cap(e1, e2, 0.9, 'P', layer),
    cap(add(e1, mul(n, 2.4)), add(e1, mul(n, -2.4)), 1.5, 'P', layer),
    cap(add(e2, mul(n, 2.4)), add(e2, mul(n, -2.4)), 1.5, 'P', layer),
  ];
}

// A kettlebell hanging from the hand, swinging along the forearm line.
export function kettlebell(hand, elbow, layer = 'front') {
  const u = unit(sub(hand, elbow));
  return [
    { k: 'ring', c: add(hand, mul(u, 1.2)), r: 2.2, w: 0.7, col: 'P', layer },
    { k: 'dot', c: add(hand, mul(u, 6)), r: 4.6, col: 'P', layer },
  ];
}

// A mudgar (Indian club) held at the handle, pointing along `ang`.
export function mudgar(hand, ang, layer = 'front') {
  const u = dir(ang);
  return [
    cap(add(hand, mul(u, -1.5)), add(hand, mul(u, 7)), 1.1, 'P', layer),
    cap(add(hand, mul(u, 7)), add(hand, mul(u, 19)), 2.8, 'P', layer),
    { k: 'dot', c: add(hand, mul(u, 22)), r: 3.8, col: 'P', layer },
  ];
}

// Chair seen from the side, facing +x, backrest at x0. Seat surface ~ y 91.
export function chairSide(x0 = 28, backTop = 60) {
  const y = 92.3;
  return [
    cap([x0, y], [x0 + 20, y], 1.3, 'Pd'),
    cap([x0 + 1, y], [x0 + 1, G], 1, 'Pd'),
    cap([x0 + 19, y], [x0 + 19, G], 1, 'Pd'),
    cap([x0, y], [x0 - 2 * (y - backTop) / (y - 60), backTop], 1.2, 'Pd'),
  ];
}

// Chair seen from the front, centred on cx (seat behind the sitter's thighs).
export function chairFront(cx = 60, top = 56) {
  const y = 88.5, l = cx - 13, r = cx + 13;
  return [
    cap([l, top], [r, top], 1.2, 'Pd'),
    cap([l, top], [l, G], 1.1, 'Pd'),
    cap([r, top], [r, G], 1.1, 'Pd'),
    cap([l, y], [r, y], 1.3, 'Pd'),
  ];
}

// Chair seen from the side but with its back toward the viewer's left, used as a hand support.
export function chairSupportSide(x0, top) {
  const y = 92.3;
  return [
    cap([x0, top], [x0, G], 1.1, 'Pd'),
    cap([x0, y], [x0 + 18, y], 1.3, 'Pd'),
    cap([x0 + 18, y], [x0 + 18, G], 1.1, 'Pd'),
  ];
}

export function pullupBar(y = 14) {
  return [cap([30, y], [90, y], 1.4, 'P'), cap([30, y], [30, 4], 1.2, 'Pd'), cap([90, y], [90, 4], 1.2, 'Pd')];
}

// Plank geometry: body in one straight line from the ankle at angle theta (deg above the floor).
export function plankLine(ankle, theta) {
  const th = (theta * Math.PI) / 180, legs = 38.6;
  const hip = [ankle[0] + legs * Math.cos(th), ankle[1] - legs * Math.sin(th)];
  const t = 90 - theta;
  const neck = [hip[0] + 30 * Math.sin(((t) * Math.PI) / 180), hip[1] - 30 * Math.cos((t * Math.PI) / 180)];
  return { hip, t, neck };
}
