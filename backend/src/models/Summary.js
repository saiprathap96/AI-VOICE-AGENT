const mongoose = require('mongoose');

/**
 * Summary schema — AI-generated post-call summary with actionable fields.
 * Created automatically after each call completes.
 */
const summarySchema = new mongoose.Schema(
  {
    callId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Call',
      required: true,
    },
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
    },
    shortSummary: { type: String, required: true },
    customerInterestLevel: {
      type: String,
      enum: ['high', 'medium', 'low', 'none'],
      default: 'medium',
    },
    mainRequirement: { type: String, default: '' },
    followUpDate: { type: Date, default: null },
    followUpRequired: { type: Boolean, default: false },
    nextAction: { type: String, default: '' },
    sentiment: {
      type: String,
      enum: ['happy', 'angry', 'interested', 'neutral', 'confused'],
      default: 'neutral',
    },
    keyPoints: [String],
    productsDiscussed: [String],
    aiGenerated: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Summary', summarySchema);
