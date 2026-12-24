// The whole spell book: per element one tap, one hold, one big move, one shield.
const shot = (n, o = {}) => ({ k: 'shot', n, ...o }), rain = (n, o = {}) => ({ k: 'rain', n, ...o }), nova = (r, d, push = 20) => ({ k: 'nova', r, d, push }), zone = o => ({ k: 'zone', ...o });
export const EL = [{ n: 'Fire', c: '#ff7426', c2: '#ffd36b', hdr: 1.55 }, { n: 'Wind', c: '#bff3df', c2: '#ffffff', hdr: 1.25 }, { n: 'Rock', c: '#c7955c', c2: '#7f5a3d', hdr: 1 }, { n: 'Water', c: '#38b2ea', c2: '#c8f1ff', hdr: 1.35 }];
export const MOVES = [
  { tap: ['Spark', [shot(1)]], hold: ['Fireball', [shot(1, { d: 3, s: 2.6, aoe: 18, v: 165 })]], both: ['Ring of Fire', [nova(54, 4, 30)]], ward: 'Fire shield' },
  { tap: ['Paper Cut', [shot(1)]], hold: ['Big Sneeze', [shot(1, { d: 3, s: 3.4, aoe: 18, v: 185 })]], both: ['Twister', [zone({ at: 'target', r: 28, l: 2.4, d: .75, pull: 62, tall: 1 })]], ward: 'Wind shield' },
  { tap: ['Pebble', [shot(1)]], hold: ['Boulder', [shot(1, { d: 3, s: 2.8, aoe: 18, v: 150 })]], both: ['Rockslide', [rain(9, { d: .7, aoe: 11, spread: 20, s: 1.7 })]], ward: 'Rock shield' },
  { tap: ['Drip', [shot(1)]], hold: ['Cannonball', [shot(1, { d: 3, s: 2.4, aoe: 18, v: 170 })]], both: ['High Tide', [nova(58, 4, 44)]], ward: 'Water shield' },
];
