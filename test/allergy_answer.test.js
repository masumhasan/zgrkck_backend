const test = require('node:test');
const assert = require('node:assert');
const { onboardingSchema } = require('../src/validators/onboarding.validator');
const { buildSafeFilter } = require('../src/services/safety_filter.service');

const check = (body) => onboardingSchema.validate(body, { stripUnknown: true });

test('completing onboarding needs allergens or an explicit "None"', () => {
  assert.ok(check({ onboardingCompleted: true }).error);
  assert.ok(check({ onboardingCompleted: true, hasNoRestrictions: false, allergies: [], specificIngredients: ['olives'] }).error);
  assert.ifError(check({ onboardingCompleted: true, hasNoRestrictions: true }).error);
  assert.ifError(check({ onboardingCompleted: true, allergies: ['Peanuts'] }).error);
});

test('a partial save does not need the allergy answer yet', () => {
  assert.ifError(check({ goal: 'Eat healthier' }).error);
});

test('"None" for allergies keeps disliked ingredients in the safe filter', () => {
  const withIngredient = buildSafeFilter({ hasNoRestrictions: true, specificIngredients: ['olives'] });
  assert.ok(withIngredient.$and?.length, 'the avoid rule is still applied');
  assert.strictEqual(buildSafeFilter({ hasNoRestrictions: true }).$and, undefined);
});
