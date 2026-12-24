import * as T from '../../vendor/three.js';
import { V, track, ss, sss, lerp, clamp } from './util.js';
// The flight. Tower stands at the origin; she enters down a street at x = +R, slides one full left circle, leaves north.
export const R = 12, DUR = 10;
const DT = 1 / 1200, T0 = -1.5, T1 = DUR + .5, L = 6, V0 = 24;
const speed = t => V0 - 4.2 * ss(1.35, 2.0, t);
export const FLICK = 1.45;
const S0 = V0 * FLICK - 1.5, Lc = 2 * Math.PI * R - L;
const kap = s => { const u = s - S0; return (ss(0, L, u) - ss(Lc + L, Lc + 2 * L, u)) / R; };
const N = Math.ceil((T1 - T0) / DT) + 1, px = new Float64Array(N), pz = new Float64Array(N), hd = new Float64Array(N);
{ let s = V0 * T0, a = 0, x = 0, z = 0, cx = 0, cz = 0, c = 0;
  for (let i = 0; i < N; i++) { const t = T0 + i * DT; px[i] = x; pz[i] = z; hd[i] = a; if (kap(s) > .999 / R) { cx += x; cz += z; c++; } const v = speed(t); a += kap(s) * v * DT; x -= Math.sin(a) * v * DT; z -= Math.cos(a) * v * DT; s += v * DT; }
  // centre of the constant-curvature arc, from its first point
  let i0 = 0; { let s2 = V0 * T0; for (let i = 0; i < N; i++) { if (kap(s2) > .9999 / R) { i0 = i; break; } s2 += speed(T0 + i * DT) * DT; } }
  const ox = px[i0] - Math.cos(hd[i0]) * R, oz = pz[i0] + Math.sin(hd[i0]) * R;
  for (let i = 0; i < N; i++) { px[i] -= ox; pz[i] -= oz; } }
export const RELEASE = (() => { let s = V0 * T0; for (let i = 0; i < N; i++) { if (s > S0 + Lc + 1.35 * L) return T0 + i * DT; s += speed(T0 + i * DT) * DT; } })();
const flat = t => { const q = clamp((t - T0) / DT, 0, N - 1.001), i = q | 0, k = q - i; return [lerp(px[i], px[i + 1], k), lerp(pz[i], pz[i + 1], k)]; };

const slipK = track([[1.05, 0], [1.3, -14], [1.78, 58], [2.2, 47], [3.1, 53], [3.9, 45], [4.8, 52], [RELEASE - .12, 47], [RELEASE + .2, -7], [RELEASE + .55, 0]]);
const rollK = track([[1.0, 0], [1.28, -16], [1.8, 40], [2.3, 30], [3.2, 35], [4.2, 29], [RELEASE - .15, 33], [RELEASE + .25, -8], [RELEASE + .8, 0]]);
const pitchK = track([[0, -1], [1.2, -3], [1.75, 11], [2.4, 8], [4.6, 9], [RELEASE - .1, 12], [RELEASE + .3, 6], [RELEASE + 1, 0]]);
const highK = track([[0, .66], [1.2, .6], [1.75, .5], [2.5, .56], [3.6, .52], [RELEASE - .15, .5], [RELEASE + .1, .56]]);
// After the release: a curve through space, leaving with the speed she had.
const ex = flat(RELEASE), ev = (() => { const a = flat(RELEASE - .01), b = flat(RELEASE + .01); return V((b[0] - a[0]) / .02, 0, (b[1] - a[1]) / .02); })();
const keys = [
  [RELEASE, V(ex[0], 0, ex[1]), ev],
  [RELEASE + 1.0, V(12.4, 5.2, -29), V(1.5, 11, -32)],
  [RELEASE + 2.1, V(17, 21, -60), V(3, 12, -20)],
  [RELEASE + 3.1, V(13.5, 31.5, -72), V(-17, 6, -5)],
  [RELEASE + 5.2, V(-42, 34, -74), V(-30, -2, 4)]];
const fly = t => { let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++; const [a, p, u] = keys[i], [b, q, w] = keys[i + 1], h = b - a, k = (t - a) / h, k2 = k * k, k3 = k2 * k;
  return p.clone().multiplyScalar(2 * k3 - 3 * k2 + 1).addScaledVector(u, (k3 - 2 * k2 + k) * h).addScaledVector(q, -2 * k3 + 3 * k2).addScaledVector(w, (k3 - k2) * h); };
export function pos(t) { let p; if (t <= RELEASE) { const f = flat(t); p = V(f[0], 0, f[1]); } else p = fly(t); p.y += highK(t) + .025 * Math.sin(t * 7.3) + .015 * Math.sin(t * 12.1 + 1); return p; }
export const vel = (t, e = .004) => pos(t + e).sub(pos(t - e)).multiplyScalar(.5 / e);
export const acc = (t, e = .05) => vel(t + e).sub(vel(t - e)).multiplyScalar(.5 / e);
const D = Math.PI / 180, Y = V(0, 1, 0);
export function rig(t) { // local axes: nose -z, up +y
  const p = pos(t), v = vel(t), air = ss(RELEASE + .1, RELEASE + .9, t);
  const yaw = Math.atan2(-v.x, -v.z) + slipK(t) * D, climb = Math.atan2(v.y, Math.hypot(v.x, v.z));
  let bank = rollK(t) * D; if (air > 0) { const a = acc(t, .12), rt = V(-v.z, 0, v.x).normalize(); bank += air * clamp(-a.dot(rt) / 26, -1, 1); }
  const q = new T.Quaternion().setFromEuler(new T.Euler(pitchK(t) * D + climb, yaw + .02 * Math.sin(t * 9), bank + .025 * Math.sin(t * 5.7), 'YXZ'));
  return { p, v, q, slip: slipK(t), m: new T.Matrix4().compose(p, q, V(1, 1, 1)) };
}
export const tip = (t, r = rig(t)) => V(0, -.1, 1.2).applyMatrix4(r.m); // bristle ends
export const heading = t => { const a = vel(t, .12); return Math.atan2(-a.x, -a.z); };
export const passTime = th => { // when she passes angle th (radians, 0 at +x, growing the way she turns)
  let best = 9, bt = 0; for (let t = FLICK - .1; t < RELEASE; t += .002) { const f = flat(t); let a = Math.atan2(-f[1], f[0]) - th; a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); if (a < best) { best = a; bt = t; } } return bt; };
// Chase camera, then crane.
const back = track([[0, 4.5], [1.3, 4.9], [2.0, 4.6], [3.1, 2.4], [3.9, 2.2], [4.9, 4.4], [RELEASE + .3, 5.6]]);
const side = track([[0, 1.1], [1.2, .9], [2.0, 2.7], [3.1, 4.7], [3.9, 4.6], [4.9, 2.6], [RELEASE + .3, 1.2]]);
const high = track([[0, 1.15], [1.2, .95], [2.0, .55], [3.2, .45], [4.2, 1.0], [RELEASE + .2, 1.1]]);
const fovK = track([[0, 40], [1.4, 43], [2.1, 40], [3.4, 37], [RELEASE - .1, 40], [RELEASE + .35, 50], [RELEASE + 2.6, 42], [DUR, 41]]);
export const CRANE = V(9.5, 27, 47), LOOK = V(3.2, 8.5, 0);
export function cam(t) {
  const tc = Math.min(t, RELEASE + .55), p = pos(tc), h = heading(tc - .06), f = V(-Math.sin(h), 0, -Math.cos(h)), r = V(Math.cos(h), 0, -Math.sin(h));
  const shake = ss(1.5, 1.8, t) * (1 - ss(RELEASE, RELEASE + .4, t)) * .012 + .03 * Math.exp(-(((t - RELEASE - .05) / .12) ** 2));
  const chase = p.clone().addScaledVector(f, -back(t)).addScaledVector(r, side(t)); chase.y += high(t) - .1;
  chase.x += shake * Math.sin(t * 41); chase.y += shake * Math.sin(t * 53 + 1); 
  const w = sss(RELEASE + .15, RELEASE + 2.75, t), e = chase.lerp(CRANE, w), drift = Math.max(0, t - RELEASE - 1.5);
  e.x += .12 * drift * w; e.y += .1 * drift * w;
  const lookW = pos(Math.min(t, RELEASE + 1.6)).addScaledVector(f, 1.1).add(V(0, .28, 0));
  const look = lookW.lerp(LOOK, sss(RELEASE + .35, RELEASE + 2.5, t));
  return { e, look, fov: fovK(t), roll: -.035 * ss(1.5, 2, t) * (1 - ss(RELEASE - .2, RELEASE + .4, t)), focus: w > .5 ? 60 : e.distanceTo(pos(t)) };
}
