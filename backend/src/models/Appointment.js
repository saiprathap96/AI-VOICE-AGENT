const mongoose = require('mongoose');

/**
 * Appointment schema — tracks demos, consultations, and follow-up meetings
 * that were booked during or after AI calls.
 */
const appointmentSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
    },
    leadId: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead' },
    callId: { type: mongoose.Schema.Types.ObjectId, ref: 'Call' },
    customerName: { type: String, required: true },
    customerPhone: { type: String, required: true },
    customerEmail: { type: String, default: '' },
    type: {
      type: String,
      enum: ['demo', 'consultation', 'clinic', 'follow-up', 'other'],
      default: 'demo',
    },
    date: { type: Date, required: true },
    time: { type: String, required: true }, // e.g. "14:30"
    duration: { type: Number, default: 30 }, // minutes
    status: {
      type: String,
      enum: ['scheduled', 'confirmed', 'completed', 'cancelled', 'no-show'],
      default: 'scheduled',
    },
    notes: { type: String, default: '' },
    meetingLink: { type: String, default: null },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reminderSent: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Appointment', appointmentSchema);
