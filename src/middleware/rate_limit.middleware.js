const { errorResponse } = require('../utils/response.util');
const { hit } = require('../services/rate_counter.service');

// Rate limiter backed by MongoDB, so the limit holds across serverless instances and restarts.
// keyFn lets OTP routes limit per email (not just per IP) so guesses can't be spread over many IPs.
// shortcut: each limiter's namespace is its creation order, which is stable for one code version
// (all instances load the same routes in the same order); pass an explicit name if limiters become dynamic.
let created = 0;
const createRateLimiter = ({ windowMs = 15 * 60 * 1000, max = 10, keyFn = (req) => req.ip } = {}) => {
  const ns = `rl${created++}`;
  return async (req, res, next) => {
    try {
      if ((await hit(`${ns}:${keyFn(req)}`, windowMs)) > max) {
        return errorResponse(res, 'Too many attempts. Please try again later.', 429);
      }
      return next();
    } catch (err) {
      return next(err);
    }
  };
};

module.exports = { createRateLimiter };
