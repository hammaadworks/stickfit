// The stick figure: bone lengths, pose solving (forward kinematics + 2-bone IK) and body primitives.
// World space is a 120 x 120 box, y grows downward, the figure faces +x in side view.
//
// Angle convention for limbs (degrees): 0 = straight down, 90 = forward (+x), 180 = straight up, -90 = back.
// Torso angle t: 0 = upright, +90 = leaning fully forward (lying face down), -90 = lying on the back.

export const BONES = { torso: 30, neck: 3.5, head: 6.5, upper: 15, fore: 14, thigh: 20, shin: 19, foot: 5 };
export const LIMB_R = 2.3;

const rad = (d) => (d * Math.PI) / 180;
export const dir = (a) => [Math.sin(rad(a)), Math.cos(rad(a))];
export const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
export const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
export const mul = (p, k) => [p[0] * k, p[1] * k];
export const unit = (p) => { const l = Math.hypot(p[0], p[1]) || 1; return [p[0] / l, p[1] / l]; };

// Two-bone IK. bend +1/-1 picks the side of the root->target line the middle joint sits on:
// for a limb pointing straight down, -1 puts the joint toward +x (knees forward), +1 toward -x (elbows back).
export function ik(root, target, l1, l2, bend) {
  const v = sub(target, root);
  const d = Math.hypot(v[0], v[1]) || 1e-6;
  const reach = Math.min(Math.max(d, Math.abs(l1 - l2) + 1e-3), l1 + l2 - 1e-3);
  const u = [v[0] / d, v[1] / d];
  const along = (l1 * l1 + reach * reach - l2 * l2) / (2 * reach);
  const h = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  const joint = [root[0] + u[0] * along - u[1] * h * bend, root[1] + u[1] * along + u[0] * h * bend];
  return [joint, add(root, mul(u, reach))];
}

function limb(root, spec, l1, l2) {
  if (spec.to) return ik(root, spec.to, l1, l2, spec.bend ?? -1);
  const joint = add(root, mul(dir(spec.u), l1 * spec.su));
  return [joint, add(joint, mul(dir(spec.l), l2 * spec.sl))];
}

const SIDE_DEFAULTS = { armA: { u: 4, l: 8 }, legA: { u: 0, l: 0 } };
const FRONT_DEFAULTS = {
  armA: { u: 10, l: 5 }, armB: { u: -10, l: -5 },
  legA: { u: 4, l: 2, f: 90, fl: 0.6 }, legB: { u: -4, l: -2, f: -90, fl: 0.6 },
};

const fillLimb = (s, isLeg) => {
  const o = { ...s };
  if (!o.to) { o.su ??= 1; o.sl ??= 1; }
  if (isLeg) { o.f ??= 90; o.fl ??= 1; }
  return o;
};

// Fill every default so that keyframes can be interpolated field by field.
export function normalize(pose) {
  const front = pose.view === 'front';
  const d = front ? FRONT_DEFAULTS : SIDE_DEFAULTS;
  const p = { t: 0, tilt: 0, chin: 0, sw: front ? 3 : 0, hw: front ? 2.5 : 0, ...pose };
  p.armA = fillLimb(p.armA ?? d.armA, false);
  p.legA = fillLimb(p.legA ?? d.legA, true);
  // In side view a missing far limb copies the near one (both move together); remember that for the glow.
  p.copiedB = { arm: !front && !pose.armB, leg: !front && !pose.legB };
  p.armB = fillLimb(p.armB ?? (front ? d.armB : p.armA), false);
  p.legB = fillLimb(p.legB ?? (front ? d.legB : p.legA), true);
  return p;
}

export function solve(p) {
  const B = BONES;
  const hip = p.hip;
  const neck = add(hip, mul([Math.sin(rad(p.t)), -Math.cos(rad(p.t))], B.torso));
  const ha = p.headAbs ?? p.t + p.tilt;
  const perp = [Math.cos(rad(p.t)), Math.sin(rad(p.t))];
  // chin (side view only): a chin tuck, the head drawn straight back along the torso normal (and a touch down), not tilted
  const head = add(add(neck, mul([Math.sin(rad(ha)), -Math.cos(rad(ha))], B.neck + B.head)),
    p.view === 'front' ? [0, 0] : add(mul(perp, -p.chin), mul([Math.sin(rad(p.t)), -Math.cos(rad(p.t))], -0.3 * p.chin)));
  const shA = add(neck, mul(perp, p.sw)), shB = add(neck, mul(perp, -p.sw));
  const hipA = add(hip, mul(perp, p.hw)), hipB = add(hip, mul(perp, -p.hw));
  const [elbowA, handA] = limb(shA, p.armA, B.upper, B.fore);
  const [elbowB, handB] = limb(shB, p.armB, B.upper, B.fore);
  const [kneeA, ankleA] = limb(hipA, p.legA, B.thigh, B.shin);
  const [kneeB, ankleB] = limb(hipB, p.legB, B.thigh, B.shin);
  const toeA = add(ankleA, mul(dir(p.legA.f), B.foot * p.legA.fl));
  const toeB = add(ankleB, mul(dir(p.legB.f), B.foot * p.legB.fl));
  return { hip, neck, head, shA, shB, hipA, hipB, elbowA, handA, elbowB, handB, kneeA, ankleA, toeA, kneeB, ankleB, toeB };
}

const cap = (a, b, col, r = LIMB_R) => ({ k: 'cap', a, b, r, col });

export function limbPrims(j, side, col) {
  return [
    cap(j['sh' + side], j['elbow' + side], col), cap(j['elbow' + side], j['hand' + side], col),
    cap(j['hip' + side], j['knee' + side], col), cap(j['knee' + side], j['ankle' + side], col),
    cap(j['ankle' + side], j['toe' + side], col, LIMB_R * 0.9),
  ];
}

export function torsoPrims(j) {
  return [
    cap(j.hipA, j.hipB, 'Y'), cap(j.shA, j.shB, 'Y'), cap(j.hip, j.neck, 'Y', LIMB_R * 1.1),
    { k: 'dot', c: j.head, r: BONES.head, col: 'Y' },
  ];
}
