// Fighting is three things: tap, hold, or hold both buttons. Pure, so it can be tested.
export const HOLD = .42, BOTH = .6;
export const attack = held => held >= HOLD ? 'hold' : 'tap';
// Change element between two attacks and the second one is a mix of the two.
export class Mix { constructor() { this.e = -1; this.t = -9; } push(e, t) { const prev = t - this.t < 1.5 && this.e >= 0 && this.e !== e ? this.e : null; this.e = e; this.t = t; return prev; } }
// Magic: one supply for every attack. Six shots, then it runs dry. It comes back when you stop shooting, and much faster down low.
export const MAGIC = 6, COST = { tap: 1, hold: 2, both: 0 }, REST = .8; // the big move is paid for with shield instead
export class Magic { constructor() { this.max = MAGIC; this.rate = 1; this.fill(); } fill() { this.n = this.max; this.wait = 0; } // max and rate grow with the powers she picks
  fit(key) { return this.n >= COST[key] ? key : this.n >= 1 ? 'tap' : null; } // not enough for a big one? then a small one. None left? nothing
  spend(key) { this.n = Math.max(0, this.n - COST[key]); if (COST[key]) this.wait = REST / this.rate; }
  step(dt, low = 0) { if (this.wait > 0) { this.wait -= dt; return; } this.n = Math.min(this.max, this.n + dt * (1.4 + 2.6 * low) * this.rate); } }
