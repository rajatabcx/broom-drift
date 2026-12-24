import test from 'node:test'; import assert from 'node:assert/strict'; import { nextWorld, hitsNeeded, bossFor, bossHealth, throughGate, CREATURES } from '../src/rules.js'; import { MOVES } from '../src/moves.js';
test('worlds only go forward, in a circle', () => { let w = 0; const seen = [0]; for (let i = 0; i < 6; i++) seen.push(w = nextWorld(w)); assert.deepEqual(seen, [0, 1, 2, 0, 1, 2, 0]); });
test('hits needed: 1, 2, 3, then 4 when the first world comes round again', () => assert.deepEqual([0, 1, 2, 3, 4, 5].map(hitsNeeded), [1, 2, 3, 4, 5, 6]));
test('a plain click is exactly one hit with every element', () => { for (const m of MOVES) { const e = m.tap[1]; assert.equal(e.length, 1); assert.equal(e[0].n, 1); assert.equal(e[0].d ?? 1, 1, m.tap[0]); } });
test('every world has its own boss from the first lap, and they get tougher', () => { assert.deepEqual([0, 1, 2].map(bossFor), ['bramble', 'crow', 'wyrm']); for (let g = 0; g < 8; g++) assert.ok(bossHealth(g + 1) > bossHealth(g)); });
test('a gate works from both sides, and only through the hole', () => { assert.ok(throughGate(2, -1, 5, 27)); assert.ok(throughGate(-2, 1, 5, 27)); assert.ok(!throughGate(2, 1, 5, 27)); assert.ok(!throughGate(2, -1, 40, 27)); });
test('every world has at least two kinds of creature', () => { for (const c of CREATURES) assert.ok(new Set(c).size >= 2); });
