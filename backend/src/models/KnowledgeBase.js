const mongoose = require('mongoose');

/**
 * KnowledgeBase schema — stores FAQ, product, pricing and policy content
 * that the AI retrieves at call time to answer customer questions accurately.
 */
const knowledgeBaseSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Business',
      required: true,
    },
    category: {
      type: String,
      enum: ['product', 'service', 'pricing', 'faq', 'company', 'policy', 'other'],
      default: 'faq',
    },
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true },
    keywords: [String], // for fast retrieval
    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    usageCount: { type: Number, default: 0 }, // times the AI referenced this entry
  },
  { timestamps: true }
);

module.exports = mongoose.model('KnowledgeBase', knowledgeBaseSchema);
