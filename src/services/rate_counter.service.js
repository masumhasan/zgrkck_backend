const { RateCounter } = require('../models/rate_counter.model');

// Atomically counts one hit for `key` inside a fixed window and returns the new count.
// A single update (not read-then-write) so concurrent serverless instances cannot undercount.
async function hit(key, windowMs) {
  const now = new Date();
  const live = { $gt: ['$resetAt', now] };
  const update = [
    {
      $set: {
        count: { $cond: [live, { $add: ['$count', 1] }, 1] },
        resetAt: { $cond: [live, '$resetAt', new Date(now.getTime() + windowMs)] },
      },
    },
  ];
  const run = () => RateCounter.findOneAndUpdate({ key }, update, { upsert: true, returnDocument: 'after', updatePipeline: true });
  try {
    return (await run()).count;
  } catch (err) {
    if (err.code !== 11000) throw err; // two first hits raced on the unique key: the row exists now, count again
    return (await run()).count;
  }
}

module.exports = { hit };
