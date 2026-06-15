const mongoose = require('mongoose');

/**
 * Lead schema — captures prospective customers identified from calls.
 * Can be auto-created from call outcomes or manually added.
 */
const leadSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
    },
    callId: { type: mongoose.Schema.Types.ObjectId, ref: 'Call' },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true },
    email: { type: String, lowercase: true, trim: true, default: '' },
    requirement: { type: String, default: '' },
    budget: { type: String, default: '' },
    status: {
      type: String,
      enum: [
        'new',
        'interested',
        'not-interested',
        'follow-up-required',
        'appointment-booked',
        'complaint',
      ],
      default: 'new',
    },
    source: {
      type: String,
      enum: ['inbound-call', 'outbound-call', 'manual', 'web-form'],
      default: 'outbound-call',
    },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    notes: { type: String, default: '' },
    followUpDate: { type: Date, default: null },
    language: { type: String, default: 'en' },
    tags: [String],
    isConverted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Lead', leadSchema);
