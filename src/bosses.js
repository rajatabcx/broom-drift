// What makes a boss a boss: three lives, one power of its own, and the few seconds after it when it is worn out and open.
//   fight, then wind (it warns you), then power (get away), then open (hit it), then fight again. Losing a life makes it furious.
import * as T from '../vendor/three.js'; import { V, Geo, col, clamp, rng } from './util.js'; import { scene, solid, mesh, glow, emit, SH } from './scene.js'; import { height } from './worlds.js'; import { LULL, WIND, OPEN } from './rules.js';
const ground = (x, z) => Math.max(0, height(x, z)), rnd = k => (Math.random() - .5) * k, a = V(), b = V();
export const tug = V();                       // what the wyrm's breath does to her, in metres a second
export const night = { k: 0, want: 0, eyes: 0 }; // how dark the crow has made it, and how bright its eyes are
export const hard = { lap: 0 }, lv = f => Math.min(LULL.length - 1, f.life + hard.lap); // each time round, a boss starts one step angrier
export const born = f => Object.assign(f, { life: 0, mood: 'fight', mt: LULL[lv({ life: 0 })] - 2, gone: false, close: 1, touch: 0 });
const go = (f, mood, t, cb) => { f.mood = mood; f.mt = t; f.close = mood === 'open' ? .6 : 1; f.mark = 0; cb.mood(f, mood); };
const calm = f => { tug.set(0, 0, 0); night.want = 0; night.eyes = 0; f.gone = false; f.o.visible = true; };
export function clear() { tug.set(0, 0, 0); night.want = night.k = night.eyes = 0; for (const v of vines) v.on = v.o.visible = v.l.visible = false; }
export const drives = f => f.mood === 'power' && f.type !== 'bramble';                                  // the power moves the boss itself
export const untouchable = f => f.mood === 'rage' || f.gone;
export function lose(f, cb) { f.life++; f.st = 0; calm(f); go(f, 'rage', 1.9, cb); }                     // one life gone
export function stagger(f, t, cb) { f.st = 0; calm(f); go(f, 'open', t, cb); }                           // caught out: open early, and for longer
export function mind(f, dt, pl, D, cb) { f.touch = Math.max(0, f.touch - dt); f.mt -= dt; const P = POWER[f.type];
  if (f.mood === 'fight') { if (f.mt <= 0 && D < 270 && D > P.near && !f.st) go(f, 'wind', WIND[f.type], cb); }
  else if (f.mood === 'wind') { if (Math.random() < dt * 60) { a.set(rnd(2), rnd(2), rnd(2)).normalize().multiplyScalar(f.r * 2.6); emit(b.copy(f.p).add(a), a.multiplyScalar(-2.6).add(f.v), { k: SH.star, c: '#ff5a3a', hdr: 1.5, s: .9, l: .36, drag: 0 }); } if (f.mt <= 0) { P.begin(f, pl); go(f, 'power', 99, cb); } }
  else if (f.mood === 'power') { if (P.step(f, dt, pl, D, cb)) stagger(f, f.bit ? 2.4 : OPEN, cb); }
  else if (f.mood === 'open') { const q = f.t * 5; for (let i = 0; i < 2; i++) if (Math.random() < dt * 40) emit(b.set(f.p.x + Math.cos(q + i * 3.14) * f.r * 1.1, f.p.y + f.r * 1.5, f.p.z + Math.sin(q + i * 3.14) * f.r * 1.1), f.v, { k: SH.star, c: '#ffe27a', hdr: 1.6, s: 1.3, l: .5, drag: 0 }); if (f.mt <= 0) go(f, 'fight', LULL[lv(f)], cb); }
  else if (f.mt <= 0) { if (D < 270) go(f, 'wind', WIND[f.type] * .8, cb); else go(f, 'fight', 2, cb); }
  if (f.mood !== 'fight') f.cd = Math.max(f.cd, .9); }
export function tint(f, c) { const q = Math.abs(Math.sin(f.t * (f.mood === 'open' ? 5 : 13))); if (f.mood === 'open') c.setRGB(.55 * q, .40 * q, .05); else if (f.mood !== 'fight') c.setRGB(.85 * q, .08, .02); }

// ---- Balor (bramble): roots burst out of the ground just in front of you, on the line you are flying. A red thread shows where.
export const vines = []; const HV = 70, TELL = 1.2; let gV = null, mV = null, mL = null; const gL = new T.CylinderGeometry(.2, .2, 1, 5); gL.translate(0, .5, 0);
function vineGeo() { const g = new Geo(), k = col('#4d2c62'), th = col('#ecdcae'), q = rng(9), at = u => V(Math.sin(u * 7) * 1.5 * (1 - u * .4), u * HV, Math.cos(u * 6 + 1) * 1.5 * (1 - u * .4)), n = 11; g.tube(Array.from({ length: n + 1 }, (_, i) => at(i / n)), Array.from({ length: n + 1 }, (_, i) => 2.5 * Math.pow(1 - i / n, .7) + .06), k, 9); for (let i = 1; i < 34; i++) { const u = i / 36, p = at(u), h = i * 2.4 + q(), d = V(Math.cos(h), .5, Math.sin(h)), r = 2.5 * Math.pow(1 - u, .7), L = 2.2 + 2.4 * (1 - u); g.tube([p.clone().addScaledVector(d, r * .7), p.clone().addScaledVector(d, r + L * .5), p.clone().addScaledVector(d, r + L).add(V(0, 1.1, 0))], [.55, .32, .03], th, 5); } return g.build(); }
function plant(x, z, py, delay = 0) { let v = vines.find(q => !q.on); if (!v) { if (vines.length > 40) return; gV ||= vineGeo(); mV ||= solid(.66, 3); if (!mL) { mL = glow('#ff3a26', .93); mL.uniforms.uC.value.multiplyScalar(1.6); } v = { o: mesh(gV, mV), l: mesh(gL, mL), p: V() }; v.l.layers.disable(1); vines.push(v); } const y = ground(x, z), s = clamp((py - y + 34) / HV, 1, 3.4); Object.assign(v, { on: true, t: -delay, x, z, y, s, hit: false, up: false }); v.o.rotation.y = Math.random() * 6.283; v.o.scale.set(1, s, 1); v.l.position.set(x, y, z); v.l.scale.set(1, HV * s, 1); v.o.visible = v.l.visible = false; }
export function step(dt, pl, cb) { night.k += (night.want - night.k) * (1 - Math.exp(-dt * (night.want ? 5 : 3)));
  for (const v of vines) { if (!v.on) continue; v.t += dt; if (v.t < 0) continue; const T1 = v.t - TELL, H = HV * v.s; let g;
    if (T1 < 0) { g = .07 * v.t / TELL; v.l.visible = true; const w = 1 + 1.6 * (v.t / TELL) * Math.abs(Math.sin(v.t * 16)); v.l.scale.x = v.l.scale.z = w; if (Math.random() < dt * 24) emit(b.set(v.x + rnd(6), v.y + .5, v.z + rnd(6)), a.set(rnd(4), 7, rnd(4)), { k: SH.puff, c: '#8a7355', s: .8, g1: 1.6, l: .5 }); }
    else { if (!v.up) { v.up = true; v.l.visible = false; cb.erupt(a.set(v.x, pl.p.y, v.z).distanceTo(pl.p)); for (let i = 0; i < 22; i++) { const q = i / 22 * 6.283; emit(b.set(v.x, v.y + 1, v.z), a.set(Math.cos(q) * 17, 12 + Math.random() * 26, Math.sin(q) * 17), { k: i % 3 ? SH.shard : SH.puff, c: i % 2 ? '#6b4a34' : '#9a7a54', s: .8 + Math.random() * .7, l: 1, g: 34, spin: 8 }); } } g = T1 < .17 ? .07 + .93 * (1 - (1 - T1 / .17) ** 3) : T1 < 2.1 ? 1 : 1 - (T1 - 2.1) / .7; if (g <= 0) { v.on = v.o.visible = false; continue; } }
    v.o.visible = true; v.o.position.set(v.x, v.y - H * (1 - g) - 1, v.z);
    if (T1 > 0 && T1 < 2.3 && !v.hit && pl.safe <= 0 && pl.p.y < v.y + H * g && Math.hypot(pl.p.x - v.x, pl.p.z - v.z) < 3.7) { v.hit = true; v.p.set(v.x, pl.p.y - 4, v.z); if (pl.ward.on) { cb.block(v, true); v.t = TELL + 2.1; } else cb.struck(v); } } }
// where she will be in s seconds if she keeps turning like this (or if she straightens out)
const ahead = (pl, s, keep) => { const h = Math.atan2(-pl.v.x, -pl.v.z) + (keep ? pl.turn * s * .5 : 0), v = Math.hypot(pl.v.x, pl.v.z) * s; return b.set(pl.p.x - Math.sin(h) * v, pl.p.y, pl.p.z - Math.cos(h) * v); };
const POWER = {
  bramble: { near: 0, begin(f) { f.left = [6, 9, 12][lv(f)]; f.nx = 0; },
    step(f, dt, pl) { f.nx -= dt; if (f.left > 0 && f.nx <= 0) { f.nx = [.62, .52, .44][lv(f)]; const p = ahead(pl, TELL + .55, f.left % 2 === 0), x = p.x, z = p.z; plant(x + rnd(5), z + rnd(5), pl.p.y); if (lv(f) > 0) { const s = f.left % 2 ? 1 : -1, w = 17 + Math.random() * 7; plant(x + pl.right.x * s * w, z + pl.right.z * s * w, pl.p.y, .08); } f.left--; } return f.left <= 0 && f.nx < -1.3; } },
  // ---- Morrigan (crow): it puts the light out. All you get is its eyes, and then it comes.
  crow: { near: 0, begin(f) { f.left = [1, 2, 2][lv(f)]; f.sub = 'wait'; f.sw = 1.7; night.want = 1; f.off = null; },
    step(f, dt, pl, D, cb) { f.sw -= dt;
      if (f.sub === 'wait') { f.gone = true; f.o.visible = false; if (!f.off) { const back = lv(f) === 2 && Math.random() < .4, h = back ? 3.14 + rnd(.7) : rnd(1.0); f.off = V().addScaledVector(pl.fwd, Math.cos(h) * 118).addScaledVector(pl.right, Math.sin(h) * 118); f.off.y = 6 + Math.random() * 14; f.back = back; } a.copy(pl.p).add(f.off).sub(f.p).multiplyScalar(4); f.v.copy(a).add(pl.v); f.mark = 0; night.eyes = f.sw < .95 ? 1 : 0; if (f.sw < .95 && f.sw + dt >= .95) cb.eyes(f); if (f.sw <= 0) { f.sub = 'dive'; f.sw = 2.6; f.gone = false; f.o.visible = true; f.dir = V().copy(pl.p).sub(f.p).normalize(); cb.dive(f); } return false; }
      f.mark = 1; night.eyes = 1; a.copy(pl.p).addScaledVector(pl.v, .04).sub(f.p); const far = a.length(), past = a.dot(f.dir) < 0; if (far > 44 && !past) f.dir.lerp(a.normalize(), 1 - Math.exp(-dt * 5)).normalize(); f.v.copy(f.dir).multiplyScalar(80).add(pl.v); if ((past && far > 24) || f.sw <= 0) { f.off = null; f.sub = 'wait'; f.sw = 1.35; if (--f.left <= 0) return true; } return false; } },
  // ---- Ouroboros (wyrm): it breathes in, and everything goes with it. Fly away, or give it something big to choke on.
  wyrm: { near: 60, begin(f) { f.sw = f.len = 3.4 + .5 * lv(f); f.bit = false; },
    step(f, dt, pl, D, cb) { f.sw -= dt; a.copy(pl.p).sub(f.p).normalize(); f.v.lerp(b.copy(a).multiplyScalar(15), 1 - Math.exp(-dt * 3.5)); const k = clamp((300 - D) / 120, 0, 1) * clamp((f.len - f.sw) * 2.5, 0, 1) * clamp(f.sw * 3, 0, 1); tug.copy(a).multiplyScalar(-k * [.68, .84, .98][lv(f)] * pl.cruise);
      for (let i = 0; i < 3; i++) if (Math.random() < dt * 60 * k) { b.copy(pl.p).addScaledVector(pl.fwd, 10 + Math.random() * 50).add(V(rnd(56), rnd(34), rnd(56))); const v = V().copy(f.p).sub(b).normalize().multiplyScalar(120 + Math.random() * 60); emit(b, v, { k: i ? SH.streak : SH.drop, c: ['#efe9dd', '#e02c1c', '#121016'][Math.random() * 3 | 0], s: i ? 1.5 : .7, l: .55, drag: 0 }); } if (Math.random() < dt * 9) emit(b.copy(f.p).addScaledVector(a, 9), f.v, { k: SH.ring, c: '#e02c1c', hdr: 1.4, s: 15, g1: -13, l: .5 });
      if (D < 14 && pl.safe <= 0) { f.bit = true; f.touch = 1.2; if (pl.ward.on) cb.block(f, true); else cb.struck(f); return true; } return f.sw <= 0; } },
};
// a big shot down its throat while it breathes in
export const chokes = (f, d) => f.type === 'wyrm' && f.mood === 'power' && d >= 3;
