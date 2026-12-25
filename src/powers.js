// What a run carries with it: the powers she picked, and the place she can continue from. Pure, so it can be tested.
// kind: how you stay alive, how you fight, how you fly. An offer has one of each. say: what it does the first time, and the second.
export const POWERS = {
  heart: { kind: 'live', name: 'One more heart', max: 2, say: ['Your row grows by one, and it comes full', 'And another one, also full'], d: 'M12 21C-6 9 6-1 12 6 18-1 30 9 12 21Z', l: 'M12 9.200v6.400M8.800 12.400h6.400' },
  shield: { kind: 'live', name: 'Thick shield', max: 2, say: ['Takes twice the beating before it breaks', 'Takes three times the beating'], d: 'M12 1.500 20.500 5v6.500c0 6-4 9.200-8.500 11.300C7.500 20.700 3.500 17.500 3.500 11.500V5Z', l: 'M12 6v12M7.500 10.500h9' },
  nine: { kind: 'live', name: 'Ninth life', max: 1, say: ['Once in every world, Biscuit saves your last heart'], d: 'M3.500 2.500 9 6.500h6l5.500-4 .8 9C21.500 18.500 17 22 12 22S2.500 18.500 2.700 11.500Z', l: 'M8.200 11.500v2.600M15.800 11.500v2.600M10.300 17.200 12 16.200l1.700 1' },
  nose: { kind: 'live', name: 'Biscuit\'s nose', max: 1, say: ['The mini map shows every hidden heart'], d: 'M12 1.500a10.500 10.500 0 1 0 .01 0Z', l: 'M12 17C3 11 9 6 12 9.500 15 6 21 11 12 17Z' },
  pocket: { kind: 'fight', name: 'Deep pockets', max: 2, say: ['Room for two more magic', 'Room for another two'], d: 'M8.500 1.500h7v2.700h-1.200v4.600l5.200 9.200a3 3 0 0 1-2.600 4.500H7.100A3 3 0 0 1 4.500 18l5.200-9.200V4.200H8.500Z', l: 'M7.500 16.500h9' },
  spring: { kind: 'fight', name: 'Quick magic', max: 2, say: ['Magic comes back almost twice as fast', 'And faster again'], d: 'M12.500 1.500 4.500 13.500h6L9 22.500l10-13h-6.500Z', l: '' },
  heavy: { kind: 'fight', name: 'Heavy hand', max: 2, say: ['Everything you throw hits a third harder', 'And another third harder'], d: 'M12 .8 14.800 7 21 4.300 18 10.300l5.200 3.200-6.200 1.300.6 6.700L12 17.300 6.400 21.500 7 14.800.8 13.500 6 10.300 3 4.300 9.200 7Z', l: '' },
  timing: { kind: 'fight', name: 'Good timing', max: 1, say: ['Twice as long to throw a hit back'], d: 'M9.500 2 2 9.200l7.500 7.200v-4.300h4.200a3.400 3.400 0 0 1 0 6.800H9.500V22h4.300a7 7 0 0 0 0-14H9.500Z', l: '' },
  breath: { kind: 'fly', name: 'Long breath', max: 2, say: ['The boost bar lasts twice as long', 'The boost bar lasts three times as long'], d: 'M2.500 3.500 11 12l-8.500 8.500Zm10 0L21.500 12l-9 8.500Z', l: '' },
  ram: { kind: 'fly', name: 'Battering broom', max: 1, say: ['Boost into small creatures and they pop'], d: 'M15.500 8a6.700 6.700 0 1 1-6.700 6.700l.1-1L2 7.500l6.600 1.800L5.500 2l6 6.200A6.700 6.700 0 0 1 15.500 8Z', l: '' },
  slide: { kind: 'fly', name: 'Slide and spark', max: 1, say: ['Every slide gives you back two magic'], d: 'M2 20.500C3 11 9 5 18 5V1.500L23 7l-5 5.500V9C11.500 9 7 13 6 20.500Z', l: '' },
};
export const KINDS = { live: ['Stay alive', '#e2523a'], fight: ['Fight', '#e0a02c'], fly: ['Fly', '#3b8fc4'] };
export const HEARTS = 5;
const n = (have, id) => Math.min(POWERS[id].max, have?.[id] || 0);
// what all of them add up to
export const effects = have => ({ hearts: HEARTS + n(have, 'heart'), magic: 6 + 2 * n(have, 'pocket'), regen: 1 + .8 * n(have, 'spring'), hit: 1 + n(have, 'heavy') / 3, wear: 1 / (1 + n(have, 'shield')), parry: 1 + n(have, 'timing'), drain: 1 / (1 + n(have, 'breath')), nine: !!n(have, 'nine'), nose: !!n(have, 'nose'), ram: !!n(have, 'ram'), slide: !!n(have, 'slide') });
export const text = (have, id) => POWERS[id].say[Math.min(POWERS[id].say.length - 1, have?.[id] || 0)];
// three to choose from: one of each kind while there are any left, new ones before second helpings, never the ones on the table last time unless nothing else is left, and laid out in any order
export function offer(have, last = [], rnd = Math.random) { const left = Object.keys(POWERS).filter(id => n(have, id) < POWERS[id].max), out = [], take = (K, any) => { const other = K.filter(id => !last.includes(id)), L = other.length || !any ? other : K; if (!L.length) return; const fresh = L.filter(id => !have?.[id]), from = fresh.length && rnd() < .8 ? fresh : L, id = from[Math.min(from.length - 1, from.length * rnd() | 0)]; out.push(id); };
  for (const k of Object.keys(KINDS)) take(left.filter(id => POWERS[id].kind === k)); while (out.length < 3 && out.length < left.length) take(left.filter(id => !out.includes(id)), true);
  for (let i = out.length - 1; i > 0; i--) { const j = Math.min(i, rnd() * (i + 1) | 0); [out[i], out[j]] = [out[j], out[i]]; } return out; }

// ---- the place to continue from: the last gate she came through
export const lapOf = gates => Math.floor(gates / 3), worldOf = gates => gates % 3;
const NUM = ['score', 'hearts', 'dist', 'time', 'kills', 'rings', 'drift', 'gates', 'falls'];
export const pack = (run, owed = false) => ({ v: 1, id: run.id, owed, last: [...(run.last || [])], powers: { ...run.powers }, ...Object.fromEntries(NUM.map(k => [k, run[k]])) });
// falling costs half the score she had at that gate. In return her hearts are full, and she keeps her powers.
export const afterFall = s => ({ ...s, falls: s.falls + 1, score: Math.floor(s.score / 2), hearts: effects(s.powers).hearts });
// anything can be in a browser's storage: take only what makes sense, or nothing
export function unpack(str) { let s; try { s = JSON.parse(str); } catch { return null; } if (!s || typeof s !== 'object' || s.v !== 1 || !NUM.every(k => Number.isFinite(s[k]) && s[k] >= 0) || !Number.isInteger(s.gates) || s.gates < 1) return null;
  const powers = {}; for (const id of Object.keys(POWERS)) { const k = s.powers && Object.hasOwn(s.powers, id) ? s.powers[id] : 0; if (Number.isInteger(k) && k > 0) powers[id] = Math.min(k, POWERS[id].max); }
  return { ...Object.fromEntries(NUM.map(k => [k, s[k]])), v: 1, id: String(s.id || ''), owed: s.owed === true, last: Array.isArray(s.last) ? s.last.filter(id => typeof id === 'string' && Object.hasOwn(POWERS, id)) : [], powers, hearts: Math.max(1, Math.min(effects(powers).hearts, Math.round(s.hearts))) }; }
