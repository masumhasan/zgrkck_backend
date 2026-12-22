const mongoose = require('mongoose');

// One row per rate-limit / budget key. Lives in MongoDB (not process memory) so every serverless instance shares it.
const rateCounterSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    count: { type: Number, default: 0 },
    resetAt: { type: Date, required: true, index: { expires: 0 } }, // TTL cleanup once the window ends
  },
  { versionKey: false }
);

const RateCounter = mongoose.model('RateCounter', rateCounterSchema);

module.exports = { RateCounter };
