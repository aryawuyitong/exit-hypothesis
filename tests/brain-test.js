const assert = require('node:assert/strict');
global.window = {};
require('../src/brain.js');

const conditions = [1, 2, 4, 8];
const all = Array.from({length: 15}, (_, i) => i + 1);
const opens = (rule, setup) =>
  conditions.every(bit => !(rule & bit) || (setup & bit));

let longest = 0, total = 0;
for (const rule of all) {
  for (let initial = 0; initial <= 15; ++initial) {
    const brain = window.makeBrain();
    let current = initial;
    const seen = new Set(), trace = [];
    let expected = all.slice();
    brain.candidates().splice(0);
    assert.deepEqual(brain.candidates(), all);
    while (brain.candidates().length > 1) {
      const probe = brain.next(current);
      assert(all.includes(probe));
      if (!trace.length) assert.equal(probe, 1);
      if (trace.length === 1) assert.equal(probe, 2);
      assert(!seen.has(probe));
      seen.add(probe);
      current = probe;
      const result = opens(rule, probe);
      trace.push(probe + (result ? '+' : '-'));
      brain.observe(probe, result);
      expected = expected.filter(r => opens(r, probe) === result);
      assert.deepEqual(brain.candidates(), expected);
      assert(expected.includes(rule));
    }
    assert.deepEqual(brain.candidates(), [rule]);
    assert.equal(brain.next(current), rule);
    const exit = current !== rule ? ' → ' + rule + '+' : '';
    if (!initial) console.log(String(rule).padStart(2), trace.join(' '), exit);
    longest = Math.max(longest, trace.length);
    total += trace.length;
  }
}
console.log('15 rules × 16 starts passed. Max probes:', longest, 'Mean:', total / 240);
