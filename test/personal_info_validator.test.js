const test = require('node:test');
const assert = require('node:assert');
const { personalInfoSchema } = require('../src/validators/personal_info.validator');

// spec: every Personal Info field is optional, any subset may be saved
test('personal info accepts a partial or empty body', () => {
  assert.equal(personalInfoSchema.validate({}).error, undefined);
  assert.equal(personalInfoSchema.validate({ weight: 70 }).error, undefined);
  assert.equal(personalInfoSchema.validate({ gender: 'Female', age: 30 }).error, undefined);
});

test('personal info still rejects out-of-range values', () => {
  assert.ok(personalInfoSchema.validate({ age: 5 }).error);
  assert.ok(personalInfoSchema.validate({ height: 10, heightUnit: 'cm' }).error);
});
