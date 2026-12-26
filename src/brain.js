window.makeBrain = function () {
  // 1 = key, 2 = facing away, 4 = pressure pad, 8 = darkness.
  let possible = Array.from({ length: 15 }, (_, i) => i + 1);
  const predictsOpen = (rule, setup) => (setup & rule) === rule;
  const cost = changes =>
    (changes & 1 ? 3 : 0) + (changes & 2 ? 1 : 0) +
    (changes & 4 ? 3 : 0) + (changes & 8 ? 3 : 0);

  function next(currentMask = 0) {
    if (possible.length < 2) return possible[0] ?? null;
    // Start with two simple controls. Skip either if it cannot teach us anything.
    let best = null;
    let score = -Infinity;
    for (let setup = 1; setup <= 14; ++setup) {
      const yes = possible.filter(rule => predictsOpen(rule, setup)).length;
      const eliminated = Math.min(yes, possible.length - yes);
      if (!eliminated) continue;
      if (setup <= 2) return setup;
      // Prefer the most balanced split, then the cheapest physical change.
      const value = eliminated * 16 - cost(setup ^ currentMask);
      if (value > score) {
        best = setup;
        score = value;
      }
    }
    return best;
  }

  function observe(testedMask, isOpen) {
    possible = possible.filter(rule => predictsOpen(rule, testedMask) === isOpen);
  }

  return { next, observe, candidates: () => possible.slice() };
};
