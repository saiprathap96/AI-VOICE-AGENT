const mongoose = require('mongoose');

/**
 * Analytics schema — daily aggregate statistics per business.
 * Populated by a cron job or triggered after calls complete.
 */
const analyticsSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
    },
    date: { type: Date, required: true },
    totalCalls: { type: Number, default: 0 },
    outboundCalls: { type: Number, default: 0 },
    inboundCalls: { type: Number, default: 0 },
    successfulCalls: { type: Number, default: 0 },
    missedCalls: { type: Number, default: 0 },
    failedCalls: { type: Number, default: 0 },
    totalMinutes: { type: Number, default: 0 },
    avgCallDuration: { type: Number, default: 0 },
    leadsGenerated: { type: Number, default: 0 },
    appointmentsBooked: { type: Number, default: 0 },
    humanHandoffs: { type: Number, default: 0 },
    sentimentBreakdown: {
      happy: { type: Number, default: 0 },
      angry: { type: Number, default: 0 },
      interested: { type: Number, default: 0 },
      neutral: { type: Number, default: 0 },
      confused: { type: Number, default: 0 },
    },
    languageBreakdown: {
      en: { type: Number, default: 0 },
      hi: { type: Number, default: 0 },
      te: { type: Number, default: 0 },
      ta: { type: Number, default: 0 },
      kn: { type: Number, default: 0 },
    },
    estimatedCost: { type: Number, default: 0 }, // USD
  },
  { timestamps: true }
);

module.exports = mongoose.model('Analytics', analyticsSchema);
