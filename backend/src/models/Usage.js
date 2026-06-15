const mongoose = require('mongoose');

/**
 * Usage schema — monthly usage and billing summary per business.
 * Tracks calls, minutes, AI tokens, and estimated costs against plan limits.
 */
const usageSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
    },
    month: { type: String, required: true }, // e.g. "2024-01"
    year: { type: Number, required: true },
    totalCalls: { type: Number, default: 0 },
    totalMinutes: { type: Number, default: 0 },
    aiTokensUsed: { type: Number, default: 0 },
    voiceApiCalls: { type: Number, default: 0 },
    smsCount: { type: Number, default: 0 },
    whatsappCount: { type: Number, default: 0 },
    storageUsedMB: { type: Number, default: 0 },
    estimatedCost: {
      calls: { type: Number, default: 0 },
      ai: { type: Number, default: 0 },
      sms: { type: Number, default: 0 },
      storage: { type: Number, default: 0 },
      total: { type: Number, default: 0 },
    },
    planLimit: {
      calls: { type: Number, default: 100 },
      minutes: { type: Number, default: 500 },
      aiTokens: { type: Number, default: 100000 },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Usage', usageSchema);
