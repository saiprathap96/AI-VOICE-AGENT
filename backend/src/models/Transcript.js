const mongoose = require('mongoose');

/**
 * Transcript schema — stores the full conversation broken into timed segments.
 * Segments track speaker identity (customer, ai, or staff).
 */
const segmentSchema = new mongoose.Schema(
  {
    speaker: {
      type: String,
      enum: ['customer', 'ai', 'staff'],
      required: true,
    },
    text: { type: String, required: true },
    timestamp: { type: Number, default: 0 }, // seconds from call start
    confidence: { type: Number, default: 1.0 }, // speech-to-text confidence [0,1]
  },
  { _id: false }
);

const transcriptSchema = new mongoose.Schema(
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
    segments: [segmentSchema],
    fullText: { type: String, default: '' }, // concatenated plain text
    language: { type: String, default: 'en' },
    wordCount: { type: Number, default: 0 },
    duration: { type: Number, default: 0 }, // seconds
  },
  { timestamps: true }
);

module.exports = mongoose.model('Transcript', transcriptSchema);
