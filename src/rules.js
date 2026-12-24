// The rules of a run, in one place. Pure, so they can be tested.
export const nextWorld = w => (w + 1) % 3;              // always onward: 1, 2, 3, then 1 again. Never back.
export const hitsNeeded = gates => gates + 1;           // one plain hit in the first world, one more after every gate
export const bossFor = w => ['bramble', 'crow', 'wyrm'][w];   // every world has one from the very start, and its gate stays sealed until it falls
export const bossHealth = gates => 18 + 5 * gates;      // in plain hits; the right element needs half
export const CREATURES = [['pod', 'bee'], ['ninja', 'bat'], ['blot', 'moth']];
export const throughGate = (before, after, off, r) => before * after <= 0 && before !== after && off < r; // either side counts

// What each world is made of, and what that means for the four elements (0 fire, 1 wind, 2 rock, 3 water).
export const CHART = [
  { made: 'plants', strong: 0, weak: 3, why: 'Fire burns plants. Water only feeds them.' },
  { made: 'rock', strong: 3, weak: 2, why: 'Water wears rock down. Rock just bounces off.' },
  { made: 'wet ink', strong: 1, weak: 0, why: 'Wind dries ink out. Fire fizzles in it.' }];
export const power = (w, e) => e === CHART[w].strong ? 2 : e === CHART[w].weak ? .5 : 1;
export const mixed = (w, a, b = null) => b === null || a === b ? power(w, a) : (power(w, a) + power(w, b)) / 2; // two elements land in between
