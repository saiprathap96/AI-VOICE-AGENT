const mongoose = require('mongoose');

/**
 * Settings schema — per-business configuration for AI, notifications,
 * CRM integration, WhatsApp messaging, and call recording.
 * One document per business (enforced by unique index on businessId).
 */
const settingsSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
      unique: true,
    },
    ai: {
      voice: { type: String, default: 'alloy' }, // OpenAI TTS voices: alloy, echo, fable, onyx, nova, shimmer
      language: { type: String, default: 'en' },
      tone: {
        type: String,
        enum: ['professional', 'friendly', 'sales', 'support', 'casual'],
        default: 'professional',
      },
      systemPrompt: {
        type: String,
        default: 'You are a helpful AI assistant.',
      },
      maxCallDuration: { type: Number, default: 300 }, // seconds
      humanHandoffTriggers: [String], // keywords that trigger human escalation
    },
    notifications: {
      email: { type: String, default: '' },
      emailOnNewLead: { type: Boolean, default: true },
      emailOnHandoff: { type: Boolean, default: true },
      emailOnDailyReport: { type: Boolean, default: false },
    },
    crm: {
      type: {
        type: String,
        enum: ['none', 'salesforce', 'hubspot', 'zoho', 'custom'],
        default: 'none',
      },
      webhookUrl: { type: String, default: '' },
      apiKey: { type: String, default: '' },
      syncLeads: { type: Boolean, default: false },
      syncAppointments: { type: Boolean, default: false },
    },
    whatsapp: {
      enabled: { type: Boolean, default: false },
      fromNumber: { type: String, default: '' },
      sendSummaryAfterCall: { type: Boolean, default: true },
    },
    recording: {
      enabled: { type: Boolean, default: true },
      storageType: {
        type: String,
        enum: ['local', 's3', 'gcs'],
        default: 'local',
      },
      retentionDays: { type: Number, default: 90 },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Settings', settingsSchema);
