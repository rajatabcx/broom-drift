// Fighting is three things: tap, hold, or hold both buttons. Pure, so it can be tested.
export const HOLD = .42, BOTH = .6;
export const attack = held => held >= HOLD ? 'hold' : 'tap';
// Change element between two attacks and the second one is a mix of the two.
export class Mix { constructor() { this.e = -1; this.t = -9; } push(e, t) { const prev = t - this.t < 1.5 && this.e >= 0 && this.e !== e ? this.e : null; this.e = e; this.t = t; return prev; } }
