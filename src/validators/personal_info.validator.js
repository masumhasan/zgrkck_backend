const Joi = require('joi');

// every field is optional (spec): the user may save any subset, or nothing
const personalInfoSchema = Joi.object({
  age: Joi.number().integer().min(13).max(120),
  heightUnit: Joi.string().valid('cm', 'ft'),
  height: Joi.when('heightUnit', {
    is: 'ft',
    then: Joi.number().min(1.5).max(9),
    otherwise: Joi.number().min(50).max(300),
  }),
  weight: Joi.number().min(10).max(500),
  weightUnit: Joi.string().valid('kg', 'lbs'),
  gender: Joi.string()
    .valid('Female', 'Male', 'Other', 'Prefer not to say'),
});

module.exports = { personalInfoSchema };

