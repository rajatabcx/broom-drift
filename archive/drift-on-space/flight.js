// Flight physics. Forces act on a real velocity, the nose only steers it, so slides, dives and hits carry momentum.
// Pure: no drawing, no browser. Units are metres, seconds, radians. Yaw 0 looks down -z and grows to the left.
export const F = { G: 20, thrust: 15, drag: .00775, boostT: 52, boostDrag: .0040, tuckT: 9, tuckDrag: .0034, grip: 6.2, driftGrip: 1.15, clear: 1.15, r: .9, ceiling: 340, stages: [.40, 1.05, 1.9], kick: [9, 20, 32, 46], rollTime: .62 };
const cl = (x, a, b) => Math.min(b, Math.max(a, x)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), damp = (l, dt) => 1 - Math.exp(-l * dt);
export const create = (x = 0, y = 10, z = 0) => ({ x, y, z, vx: 0, vy: 0, vz: -30, yaw: 0, pitch: 0, wy: 0, bank: 0, slip: 0, speed: 30, alt: 10, flow: 0, gas: 0, drifting: false, driftDir: 0, charge: 0, stage: 0, boost: 60, boosting: false, tuck: 0, roll: 0, rollDir: 0, rollT: 0, rollCd: 0, edge: 0, edgeArmed: true, flip: 0, flipT: 0, tuckHeld: 0, tumble: 0, tumbleV: 0, burst: 0, near: new Map(), t: 0 });
export const nose = s => ({ x: -Math.sin(s.yaw) * Math.cos(s.pitch), y: Math.sin(s.pitch), z: -Math.cos(s.yaw) * Math.cos(s.pitch) });
export function startRoll(s, dir) { if (s.rollT > 0 || s.rollCd > 0) return false; s.rollT = F.rollTime; s.rollDir = dir; return true; }
// inp: x -1 left..1 right, y -1 dive..1 climb, drift, boost, tuck. env: height(x,z), collide(s) -> [{nx,ny,nz,depth,kind,id}]. Returns events.
export function step(s, inp, dt, env) {
  const ev = []; s.t += dt; const x = cl(inp.x, -1, 1), y = cl(inp.y, -1, 1);
  s.speed = Math.hypot(s.vx, s.vy, s.vz) || 1e-4;
  // ---- rolls: a tap, or leaning all the way over for long enough
  s.rollCd = Math.max(0, s.rollCd - dt); if (Math.abs(x) > .92 && !inp.drift) { s.edge += dt; if (s.edge > 1.05 && s.edgeArmed) { s.edgeArmed = false; if (startRoll(s, Math.sign(x))) ev.push({ k: 'roll', auto: true }); } } else { s.edge = 0; if (Math.abs(x) < .5) s.edgeArmed = true; }
  let side = 0; if (s.rollT > 0) { s.rollT -= dt; const k = cl(1 - s.rollT / F.rollTime, 0, 1), e = k * k * (3 - 2 * k); s.roll = -s.rollDir * e * Math.PI * 2; side = s.rollDir * 26 * Math.sin(k * Math.PI); if (s.rollT <= 0) { s.roll = 0; s.rollCd = .12; ev.push({ k: 'rolled' }); } }
  if (inp.tuck) s.tuckHeld += dt; else { if (s.tuckHeld > 0 && s.tuckHeld < .22 && s.flipT <= 0) { s.flipT = .7; ev.push({ k: 'flip' }); } s.tuckHeld = 0; } if (s.flipT > 0) { s.flipT -= dt; const k = cl(1 - s.flipT / .7, 0, 1); s.flip = -Math.PI * 2 * (k * k * (3 - 2 * k)); if (s.flipT <= 0) s.flip = 0; }
  const tucked = s.tuckHeld > .16; s.tuck += ((tucked ? 1 : 0) - s.tuck) * damp(9, dt);
  // ---- drift
  // The side is locked when it starts: the way you steer, or are already leaning, or swung last time.
  const canDrift = inp.drift && s.speed > 14; if (canDrift && !s.drifting) { s.driftDir = Math.abs(x) > .08 ? Math.sign(x) : Math.abs(s.wy) > .12 ? -Math.sign(s.wy) : -(s.driftDir || -1); s.drifting = true; s.charge = 0; s.stage = 0; s.wy = -s.driftDir * 2.9; s.vy += 3.2; ev.push({ k: 'drift', dir: s.driftDir }); }
  if (s.drifting && !canDrift) { s.drifting = false; if (s.charge > .14) { const n = nose(s), sp = s.speed + F.kick[s.stage]; s.vx = s.vx * .25 + n.x * sp * .75; s.vy = s.vy * .25 + n.y * sp * .75; s.vz = s.vz * .25 + n.z * sp * .75; const m = Math.hypot(s.vx, s.vy, s.vz); s.vx *= sp / m; s.vy *= sp / m; s.vz *= sp / m; s.speed = sp; s.burst = .5 + s.stage * .22; ev.push({ k: 'release', stage: s.stage, charge: s.charge }); } else ev.push({ k: 'driftEnd' }); s.charge = s.stage = 0; }
  // ---- steering turns the nose, not the velocity
  const auth = cl(s.speed / 28, .35, 1), into = x * s.driftDir, hold = into >= 0 ? .66 + .34 * into : .66 + .46 * into, wT = -(s.drifting ? s.driftDir * hold * 2.15 : x * 1.62 / (1 + Math.max(0, s.speed - 44) / 48)) * (1 - .45 * s.tuck) * auth / (1 + Math.max(0, s.speed - 80) / 190); s.wy += (wT - s.wy) * damp(s.drifting ? 7 : 12, dt); s.yaw = wrap(s.yaw + s.wy * dt);
  const pT = cl((y > 0 ? y * .85 : y * 1.05) - s.tuck * (s.alt > 14 ? .34 : 0), -1.3, 1); s.pitch += (pT - s.pitch) * damp(7, dt);
  // ---- forces along the path
  s.boosting = !!inp.boost && s.boost > 0 && !(s.boostLock > 0); if (s.boosting) { s.boost = Math.max(0, s.boost - 24 * dt); if (s.boost === 0) s.boostLock = .8; } s.boostLock = Math.max(0, (s.boostLock || 0) - dt); s.burst = Math.max(0, s.burst - dt);
  let sp = s.speed, ux = s.vx / sp, uy = s.vy / sp, uz = s.vz / sp; const n = nose(s); const fast = s.boosting || s.burst > 0;
  // Pace is how fast she cruises: it grows with clean flying and drifts. The throttle leans on it, up or down.
  s.gas += ((inp.gas || 0) - s.gas) * damp(8, dt); const want = (44 + 40 * s.flow) * (s.gas > 0 ? 1 + .36 * s.gas : 1 + .52 * s.gas), push = F.drag * want * want + (s.gas ? (want - sp) * .7 * Math.abs(s.gas) : 0);
  const T = s.boosting ? F.boostT + 14 * s.flow : s.drifting ? Math.max(push, F.drag * 44 * 44) * 1.25 : push + (F.tuckT - F.thrust) * s.tuck, D = fast ? F.boostDrag : F.drag + (F.tuckDrag - F.drag) * s.tuck; const cos = cl(ux * n.x + uy * n.y + uz * n.z, -1, 1), sin = Math.sqrt(1 - cos * cos);
  sp += ((T > 0 ? T * Math.max(.2, cos) : T) - D * sp * sp - F.G * uy - sp * sin * (s.drifting ? .055 : .34)) * dt; sp = cl(sp, 9, 165);
  // ---- lift: swings the path toward the nose without adding energy
  const over = Math.max(0, Math.abs(s.slip) - .72), g = damp((s.drifting ? F.driftGrip + over * 11 : F.grip) * cl(sp / 24, .4, 1), dt); ux += (n.x - ux) * g; uy += (n.y - uy) * (s.drifting ? damp(3.5, dt) : g); uz += (n.z - uz) * g; let m = Math.hypot(ux, uy, uz) || 1; ux /= m; uy /= m; uz /= m; s.vx = ux * sp; s.vy = uy * sp; s.vz = uz * sp;
  const rx = Math.cos(s.yaw), rz = -Math.sin(s.yaw); s.x += (s.vx + rx * side) * dt; s.y += s.vy * dt; s.z += (s.vz + rz * side) * dt;
  s.slip = Math.hypot(ux, uz) > .05 ? wrap(s.yaw - Math.atan2(-ux, -uz)) : 0;
  if (s.drifting) { s.charge += Math.min(1, Math.abs(s.slip) * 1.8) * cl(sp / 42, .7, 1.4) * dt; const st = F.stages.filter(q => s.charge > q).length; if (st > s.stage) { s.stage = st; ev.push({ k: 'stage', stage: st }); } }
  // ---- ground and water
  const gy = Math.max(env.height(s.x, s.z), 0), e = 1.5, nx = Math.max(env.height(s.x - e, s.z), 0) - Math.max(env.height(s.x + e, s.z), 0), nz = Math.max(env.height(s.x, s.z - e), 0) - Math.max(env.height(s.x, s.z + e), 0), nl = Math.hypot(nx, 2 * e, nz); s.alt = s.y - gy; s.water = env.height(s.x, s.z) < 0;
  if (s.alt < 5 && s.vy < 0) s.vy += (5 - s.alt) * 9 * dt; // air cushion
  // a fast, shallow touch on water skips like a flat stone
  if (s.alt < F.clear && s.water && s.vy < -2.2 && s.speed > 42 && s.vy > -s.speed * .62) { ev.push({ k: 'skip', hard: -s.vy }); s.y = gy + F.clear; s.vy = Math.min(16, -s.vy * .62 + 4.5); s.pitch = Math.max(s.pitch, .12); }
  if (s.alt < F.clear) { const v = (s.vx * nx + s.vy * 2 * e + s.vz * nz) / nl; s.y = gy + F.clear; if (v < 0) { const k = env.soft ? 1 : 1.18; s.vx -= nx / nl * v * k; s.vy -= 2 * e / nl * v * k; s.vz -= nz / nl * v * k; if (v < -13 && !env.soft) { ev.push({ k: 'ground', hard: -v }); s.vx *= .86; s.vz *= .86; } } s.alt = F.clear; const slope = Math.asin(cl(s.vy / (Math.hypot(s.vx, s.vy, s.vz) || 1), -.9, .9)); if (s.pitch < slope) s.pitch += (slope - s.pitch) * damp(14, dt); }
  if (s.y > F.ceiling) { s.vy -= (s.y - F.ceiling) * 1.2 * dt; s.pitch -= Math.min(1, (s.y - F.ceiling) * .02) * dt; }
  // ---- solid things: slide along them, bounce a little, spin from the blow
  const seen = new Set(); for (const c of env.collide(s)) { seen.add(c.id); if (c.depth > 0) { const v = s.vx * c.nx + s.vy * c.ny + s.vz * c.nz; s.x += c.nx * c.depth; s.y += c.ny * c.depth; s.z += c.nz * c.depth; s.near.set(c.id, 'hit'); if (v < 0) { s.vx -= c.nx * v * 1.35; s.vy -= c.ny * v * 1.35; s.vz -= c.nz * v * 1.35; const hard = -v; if (hard > 9) { const cr = c.nx * -Math.cos(s.yaw) + c.nz * Math.sin(s.yaw); s.tumbleV += cl(hard * .22, 2, 10) * (cr >= 0 ? 1 : -1); s.vx *= .74; s.vy *= .74; s.vz *= .74; ev.push({ k: 'hit', hard, c }); } const want = Math.atan2(-s.vx, -s.vz); s.yaw = wrap(s.yaw + wrap(want - s.yaw) * cl(hard / 40, .1, .8)); } } else if (c.depth > -4.2 && s.speed > 34 && !s.near.has(c.id)) s.near.set(c.id, 'near'); }
  for (const [id, st] of s.near) if (!seen.has(id)) { s.near.delete(id); if (st === 'near') ev.push({ k: 'near' }); }
  s.tumbleV += (-s.tumble * 60 - s.tumbleV * 7) * dt; s.tumble += s.tumbleV * dt;
  s.speed = Math.hypot(s.vx, s.vy, s.vz); const bT = cl(s.wy * (.35 + s.speed * .009) + s.slip * .30, -1.15, 1.15); s.bank += (bT - s.bank) * damp(8, dt); return ev;
}
