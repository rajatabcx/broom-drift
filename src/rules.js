// The rules of a run, in one place. Pure, so they can be tested.
export const nextWorld = w => (w + 1) % 3;              // always onward: 1, 2, 3, then 1 again. Never back.
export const hitsNeeded = gates => gates + 1;           // one plain hit in the first world, one more after every gate
export const bossFor = w => ['bramble', 'crow', 'wyrm'][w];   // every world has one from the very start, and its gate stays sealed until it falls
export const LIVES = 3;                                       // a boss has three. Each one it loses makes it angrier
export const bossHealth = gates => LIVES * (40 + 4 * gates); // in plain hits; the right element needs half, and hits count double while it is open
export const bossFloor = (max, life) => max * (LIVES - 1 - life) / LIVES; // one volley can never take more than one life
export const LULL = [8, 7, 6], OPEN = 5.5;                    // seconds of ordinary fighting before it uses its power, and how long it is worn out after
export const WIND = { bramble: 1.2, crow: 1.1, wyrm: 1.7 };   // the warning. The wyrm's is longest: you have to turn round
export const inNeed = hearts => hearts <= 2;                  // when the mini map starts to beat
export const HEART_NEAR = 20;                              // metres. A near miss is enough: from here a heart flies to you
export const heartPull = (dt, held) => 1 - Math.exp(-dt * (5 + 30 * held)); // share of the gap closed in one frame, stronger the longer it has hold, so even a boost can't outrun it
export const CREATURES = [['pod', 'bee'], ['ninja', 'bat'], ['blot', 'moth']];
export const throughGate = (before, after, off, r) => before * after <= 0 && before !== after && off < r; // either side counts

// What each world is made of, and what that means for the four elements (0 fire, 1 wind, 2 rock, 3 water).
export const CHART = [
  { made: 'plants', strong: 0, weak: 3, why: 'Fire burns plants. Water only feeds them.' },
  { made: 'rock', strong: 3, weak: 2, why: 'Water wears rock down. Rock just bounces off.' },
  { made: 'wet ink', strong: 1, weak: 0, why: 'Wind dries ink out. Fire fizzles in it.' }];
export const power = (w, e) => e === CHART[w].strong ? 2 : e === CHART[w].weak ? .5 : 1;
export const mixed = (w, a, b = null) => b === null || a === b ? power(w, a) : (power(w, a) + power(w, b)) / 2; // two elements land in between
