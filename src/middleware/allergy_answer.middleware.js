const { User } = require('../models/user.model');
const { errorResponse } = require('../utils/response.util');

// Accounts that skipped the allergy question (older builds) are filtered as "no allergies", which is not safe to plan
// from. Plan endpoints refuse until they answer; the app sends them to the allergy screen on this 428.
const requireAllergyAnswer = async (req, res, next) => {
  try {
    const o = (await User.findById(req.user.id).select('onboarding.hasNoRestrictions onboarding.allergies').lean().exec())?.onboarding || {};
    if (o.hasNoRestrictions === true || (o.allergies || []).length > 0) return next();
    return errorResponse(res, 'Please confirm your allergies before we plan meals for you.', 428, { code: 'ALLERGIES_UNANSWERED' });
  } catch (err) {
    return next(err);
  }
};

module.exports = { requireAllergyAnswer };
