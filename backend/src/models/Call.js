const mongoose = require('mongoose');

/**
 * Call schema — the central record for every AI call made or received.
 * Links to Transcript and Summary sub-documents for full call intelligence.
 */
const callSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
    },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    customerName: { type: String, default: 'Unknown' },
    customerPhone: { type: String, required: true },
    customerEmail: { type: String, default: null },
    direction: {
      type: String,
      enum: ['inbound', 'outbound'],
      default: 'outbound',
    },
    status: {
      type: String,
      enum: [
        'initiated',
        'ringing',
        'in-progress',
        'completed',
        'failed',
        'missed',
        'human-handoff',
      ],
      default: 'initiated',
    },
    duration: { type: Number, default: 0 }, // in seconds
    recordingUrl: { type: String, default: null },
    recordingDuration: { type: Number, default: 0 },
    transcriptId: { type: mongoose.Schema.Types.ObjectId, ref: 'Transcript' },
    summaryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Summary' },
    language: { type: String, default: 'en' },
    purpose: { type: String, default: 'General Inquiry' },
    sentiment: {
      type: String,
      enum: ['happy', 'angry', 'interested', 'neutral', 'confused'],
      default: 'neutral',
    },
    outcome: {
      type: String,
      enum: [
        'lead-captured',
        'appointment-booked',
        'information-provided',
        'complaint-raised',
        'human-handoff',
        'no-answer',
        'follow-up-required',
        'not-interested',
      ],
      default: 'information-provided',
    },
    handoffReason: { type: String, default: null },
    twilioCallSid: { type: String, default: null },
    vapiCallId: { type: String, default: null },
    startTime: { type: Date, default: Date.now },
    endTime: { type: Date, default: null },
    cost: { type: Number, default: 0 }, // in USD
    notes: { type: String, default: null },
    tags: [String],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Call', callSchema);
