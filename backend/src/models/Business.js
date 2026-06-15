const mongoose = require('mongoose');

/**
 * Business schema — represents a tenant in the multi-tenant architecture.
 * Each user belongs to a business. AI configuration is stored here.
 */
const businessSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, lowercase: true },
    phone: { type: String, default: '' },
    website: { type: String, default: '' },
    industry: { type: String, default: 'General' },
    plan: {
      type: String,
      enum: ['free', 'starter', 'professional', 'enterprise'],
      default: 'free',
    },
    logo: { type: String, default: null },
    address: {
      street: { type: String, default: '' },
      city: { type: String, default: '' },
      state: { type: String, default: '' },
      country: { type: String, default: '' },
      zip: { type: String, default: '' },
    },
    // AI agent configuration per business
    aiConfig: {
      voice: { type: String, default: 'alloy' }, // OpenAI TTS voice
      language: { type: String, default: 'en' },
      tone: { type: String, default: 'professional' },
      systemPrompt: {
        type: String,
        default:
          'You are a helpful AI assistant for a business. Answer customer questions based on the knowledge base provided.',
      },
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Business', businessSchema);
