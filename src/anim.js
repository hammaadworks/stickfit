// Keyframe timeline: an exercise is a list of poses and the loop fractions at which each is reached.
// Between keys the pose is eased (cubic in-out); after the last key it eases back to the first.
// An exercise may instead give `at(u)` returning a pose for loop fraction u (for circles and holds).
import { normalize, solve, limbPrims, torsoPrims } from './body.js';

const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

export function lerp(a, b, t) {
  if (typeof a === 'number' && typeof b === 'number') return a + (b - a) * t;
  if (Array.isArray(a)) return a.map((v, i) => lerp(v, b[i], t));
  if (a && typeof a === 'object' && b && typeof b === 'object') {
    const o = {};
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      o[k] = k in a && k in b ? lerp(a[k], b[k], t) : (a[k] ?? b[k]);
    }
    return o;
  }
  return t < 0.5 ? a : b;
}

export function poseAt(ex, u) {
  if (ex.at) return normalize({ view: ex.view, ...ex.at(u) });
  const keys = ex.keys.map((k) => normalize({ view: ex.view, ...k }));
  const times = ex.times;
  let i = times.length - 1;
  while (i > 0 && times[i] > u) i--;
  const t0 = times[i], t1 = i + 1 < times.length ? times[i + 1] : 1;
  const local = t1 > t0 ? (u - t0) / (t1 - t0) : 0;
  return lerp(keys[i], keys[(i + 1) % keys.length], ease(local));
}

const GROUND = { k: 'cap', a: [4, 110], b: [116, 110], r: 0.6, col: 'G' };
const FLOOR = 110;
const BODY_JOINTS = ['head', 'neck', 'hip', 'handA', 'handB', 'kneeA', 'kneeB', 'ankleA', 'ankleB', 'toeA', 'toeB'];

// A soft shadow on the floor under whatever part of the body is low; it fades as the body leaves the floor.
function shadow(j) {
  const pts = BODY_JOINTS.map((k) => j[k]);
  const w = pts.map((p) => Math.max(0, Math.min(1, 1 - (FLOOR - p[1]) / 35)) + 1e-3);
  const sum = w.reduce((a, b) => a + b, 0);
  const cx = pts.reduce((a, p, i) => a + p[0] * w[i], 0) / sum;
  const spread = Math.sqrt(pts.reduce((a, p, i) => a + w[i] * (p[0] - cx) ** 2, 0) / sum);
  const lift = Math.max(0, FLOOR - 3 - Math.max(...pts.map((p) => p[1])));
  return { k: 'ell', c: [cx, FLOOR + 0.6], rx: spread * 1.7 + 7, ry: 2.2, col: 'S', o: 0.45 * Math.max(0.15, 1 - lift / 25), soft: 1.2 };
}

// A soft glow behind the limbs doing the work, so the eye goes to them.
const FOCUS = {
  armA: ['shA', 'elbowA', 'handA'], armB: ['shB', 'elbowB', 'handB'],
  legA: ['hipA', 'kneeA', 'ankleA'], legB: ['hipB', 'kneeB', 'ankleB'], core: ['hip', 'neck'], head: ['neck', 'head'],
};
function glow(j, parts, copiedB) {
  const hidden = (part) => (part === 'armB' && copiedB.arm) || (part === 'legB' && copiedB.leg);
  return parts.filter((part) => !hidden(part)).flatMap((part) => {
    const js = FOCUS[part].map((k) => j[k]);
    return js.slice(1).map((p, i) => ({ k: 'cap', a: js[i], b: p, r: 4.2, col: 'Y', o: 0.22, soft: 2.2, fx: true }));
  });
}

// A fading trail behind fast-moving hands or feet.
const TRAIL_STEPS = 8, TRAIL_GAP = 0.012;
function trails(ex, u, joints) {
  return joints.map((k) => ({
    k: 'path', r: 1.6, col: 'Y', o: 0.28, fx: true,
    pts: Array.from({ length: TRAIL_STEPS }, (_, i) => solve(poseAt(ex, (u - i * TRAIL_GAP + 1) % 1))[k]),
  }));
}

// All primitives for one frame, in paint order. Structure must not change between frames.
export function framePrims(ex, u) {
  const p = poseAt(ex, u);
  const j = solve(p);
  const props = ex.props ? ex.props(j, p) : [];
  const layer = (name) => props.filter((q) => (q.layer ?? 'back') === name);
  const side = p.view !== 'front';
  return [
    ...(ex.noGround ? [] : [GROUND, shadow(j)]),
    ...layer('back'),
    ...(ex.focus ? glow(j, ex.focus, p.copiedB) : []),
    ...(ex.trail ? trails(ex, u, ex.trail) : []),
    ...limbPrims(j, 'B', side ? 'Yd' : 'Y'),
    ...layer('mid'),
    ...torsoPrims(j),
    ...limbPrims(j, 'A', 'Y'),
    ...layer('front'),
  ];
}
