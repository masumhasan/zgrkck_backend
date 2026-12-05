const Joi = require('joi');

const onboardingSchema = Joi.object({
  goal: Joi.string().trim().allow(null, '').optional(),
  secondaryGoals: Joi.array().items(Joi.string().trim()).unique().max(10).optional(),
  dietaryPreference: Joi.string().trim().optional(),
  nutritionFocuses: Joi.array().items(Joi.string().trim()).optional(),
  favouriteCuisines: Joi.array().items(Joi.string().trim()).optional(),
  hasNoRestrictions: Joi.boolean().optional(),
  allergies: Joi.array().items(Joi.string().trim()).optional(),
  dietaryRestrictions: Joi.array().items(Joi.string().trim()).optional(),
  specificIngredients: Joi.array().items(Joi.string().trim()).optional(),
  cookingTime: Joi.string().trim().optional(),
  cookingSkill: Joi.string().trim().optional(),
  householdType: Joi.string().trim().optional(),
  adultsCount: Joi.number().min(0).optional(),
  childrenCount: Joi.number().min(0).optional(),
  onboardingCompleted: Joi.boolean().optional(),
}).custom((value, helpers) => {
  // allergy safety (spec 4.2 screen 5): onboarding cannot be completed without picking allergens or answering "None"
  const answered = value.hasNoRestrictions === true || (value.allergies || []).length > 0;
  if (value.onboardingCompleted && !answered) {
    return helpers.message('Answer the allergy question: pick your allergens or choose "None"');
  }
  return value;
});

module.exports = { onboardingSchema };
