// What a series of clicks means. Pure, so it can be tested. L = cast, R = ward.
export const GAP = .95, FINISH = ['LLL', 'LLR', 'LRL', 'RLL'];
export class Chain { constructor() { this.s = ''; this.t = -9; }
  push(k, t) { if (t - this.t > GAP) this.s = ''; this.t = t; this.s = (this.s + k).slice(-3); if (FINISH.includes(this.s)) { const f = this.s; this.s = ''; return f; } return this.s === 'LL' ? 'LL' : k; }
  live(t) { return t - this.t > GAP ? '' : this.s; } }
export const HOLD = .42, FULL = 1.15;
// Which cast comes out: holding wins, then the trick you are doing, then the click chain ('' means ask the chain).
export const castKind = (f, held) => held >= FULL ? 'F' : held >= HOLD ? 'H' : f.rollT > 0 ? 'roll' : f.drifting && Math.abs(f.slip) > .15 ? 'drift' : f.pitch < -.42 && f.speed > 50 ? 'dive' : '';
// Elements used in a row. Two different ones fuse, all four together set off the big one.
export class Mix { constructor() { this.e = -1; this.t = -9; this.seen = []; }
  push(e, t) { const live = t - this.t < 1.5, prev = live ? this.e : -1; if (!live) this.seen = []; if (this.seen.includes(e)) this.seen = prev === e ? this.seen : [e]; else this.seen.push(e); this.e = e; this.t = t; if (this.seen.length === 4) { this.seen = []; this.e = -1; return { all: true }; } return { fuse: prev >= 0 && prev !== e ? prev : null }; } }
// What one element does to a foe that is already carrying another.
export function react(f, e) { if (e === 1 && f.soak > 0) return 'freeze'; if (e === 2 && f.frozen > 0) return 'shatter'; if (e === 1 && f.burn > 0) return 'spread'; return null; }
