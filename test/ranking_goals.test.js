const test = require('node:test');
const assert = require('node:assert');
const { score } = require('../src/services/ranking.service');

const meal = (protein, minutes = 30) => ({
  meta: { cuisines: [{ name: 'Greek' }], tags: [] },
  timing: { totalMinutes: minutes },
  nutrition: { status: 'complete', perServing: { kcal: 500, protein } },
});

test('the primary goal lifts a matching recipe and says why', () => {
  const plain = score(meal(40), {}, {});
  const primary = score(meal(40), { goal: 'Eat more protein' }, {});
  assert.ok(primary.match > plain.match);
  assert.match(primary.reason, /Supports your goal: Eat more protein/);
});

test('a secondary goal only breaks ties: far smaller than the primary', () => {
  const plain = score(meal(40), {}, {});
  const secondary = score(meal(40), { goal: 'Save money', secondaryGoals: ['Eat more protein'] }, {});
  const primary = score(meal(40), { goal: 'Eat more protein' }, {});
  assert.ok(secondary.match > plain.match && secondary.match < primary.match);
  assert.doesNotMatch(secondary.reason, /Supports your goal/);
});

test('a recipe that does not serve the goal is not lifted', () => {
  assert.strictEqual(score(meal(5), { goal: 'Eat more protein' }, {}).match, score(meal(5), {}, {}).match);
});
