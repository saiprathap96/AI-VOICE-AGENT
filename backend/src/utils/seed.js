require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Business = require('../models/Business');
const Call = require('../models/Call');
const Transcript = require('../models/Transcript');
const Summary = require('../models/Summary');
const Lead = require('../models/Lead');
const Appointment = require('../models/Appointment');
const KnowledgeBase = require('../models/KnowledgeBase');
const Settings = require('../models/Settings');
const Usage = require('../models/Usage');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ai-voice-hub';

const customerNames = [
  'Arjun Sharma', 'Priya Patel', 'Ravi Kumar', 'Sneha Reddy', 'Vikram Singh',
  'Ananya Nair', 'Rohit Verma', 'Kavya Menon', 'Suresh Gupta', 'Meera Iyer',
  'Aditya Rao', 'Pooja Shah', 'Kiran Bhat', 'Deepa Pillai', 'Nikhil Joshi',
  'Sanjana Desai', 'Rahul Chandra', 'Lavanya Krishnan', 'Amit Tiwari', 'Divya Agarwal',
];

const purposes = [
  'Product Demo Request', 'Pricing Inquiry', 'Technical Support', 'Billing Question',
  'Service Upgrade', 'General Inquiry', 'Complaint Resolution', 'Partnership Inquiry',
  'Free Trial Request', 'Feature Request',
];

const sentiments = ['happy', 'angry', 'interested', 'neutral', 'confused'];
const outcomes = ['lead-captured', 'appointment-booked', 'information-provided', 'complaint-raised', 'human-handoff', 'follow-up-required', 'not-interested'];
const statuses = ['completed', 'completed', 'completed', 'missed', 'failed', 'human-handoff'];
const languages = ['en', 'en', 'en', 'hi', 'te', 'ta', 'kn'];
const leadStatuses = ['new', 'interested', 'not-interested', 'follow-up-required', 'appointment-booked', 'complaint'];

function randomItem(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function daysAgo(n) { return new Date(Date.now() - n * 24 * 60 * 60 * 1000); }

async function seed(isMemory = false) {
  try {
    if (!isMemory) {
      await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 2000 });
      console.log('✅ Connected to MongoDB');
    }

    // Clear all collections
    await Promise.all([
      User.deleteMany({}), Business.deleteMany({}), Call.deleteMany({}),
      Transcript.deleteMany({}), Summary.deleteMany({}), Lead.deleteMany({}),
      Appointment.deleteMany({}), KnowledgeBase.deleteMany({}),
      Settings.deleteMany({}), Usage.deleteMany({}),
    ]);
    console.log('🗑️  Cleared all collections');

    // Create demo business
    const business = await Business.create({
      name: 'TechSolutions India',
      email: 'admin@demo.com',
      phone: '+91 98765 43210',
      website: 'https://techsolutions.in',
      industry: 'Technology',
      plan: 'professional',
      aiConfig: {
        voice: 'alloy',
        language: 'en',
        tone: 'professional',
        systemPrompt: 'You are Aria, a helpful AI assistant for TechSolutions India. Answer customer questions about our AI Voice Hub product based on the knowledge base. Be friendly, professional, and concise.',
      },
    });

    // Create admin user
    const adminPassword = await bcrypt.hash('demo1234', 12);
    const adminUser = await User.create({
      name: 'Demo Admin',
      email: 'admin@demo.com',
      password: adminPassword,
      role: 'admin',
      businessId: business._id,
      phone: '+91 98765 43210',
      isActive: true,
      lastLogin: new Date(),
    });

    // Create staff user
    const staffPassword = await bcrypt.hash('staff1234', 12);
    await User.create({
      name: 'Priya Staff',
      email: 'staff@demo.com',
      password: staffPassword,
      role: 'staff',
      businessId: business._id,
      phone: '+91 87654 32109',
      isActive: true,
    });

    // Create demo end-customer (user)
    const userPassword = await bcrypt.hash('user1234', 12);
    await User.create({
      name: 'Rahul Customer',
      email: 'user@demo.com',
      password: userPassword,
      role: 'user',
      businessId: business._id,
      phone: '+91 76543 21098',
      isActive: true,
    });

    // Create settings
    await Settings.create({
      businessId: business._id,
      ai: { voice: 'alloy', language: 'en', tone: 'professional', maxCallDuration: 600, humanHandoffTriggers: ['speak to human', 'talk to agent', 'supervisor'] },
      notifications: { email: 'admin@demo.com', emailOnNewLead: true, emailOnHandoff: true },
      recording: { enabled: true, storageType: 'local', retentionDays: 90 },
    });

    // Create knowledge base entries
    const kbEntries = [
      { category: 'product', title: 'AI Voice Hub Overview', content: 'AI Voice Hub is an AI-powered voice calling platform for businesses. It automates inbound and outbound calls, captures leads, generates transcripts, and provides detailed analytics. Our platform uses advanced NLP to understand customer queries and respond naturally in multiple languages.', keywords: ['AI', 'voice', 'calling', 'automation', 'platform'] },
      { category: 'pricing', title: 'Pricing Plans', content: 'We offer three pricing plans:\n\n1. Starter Plan - Rs.2,999/month: 100 AI calls, basic transcription, lead capture, email support.\n\n2. Professional Plan - Rs.7,999/month: 500 AI calls, full transcription, lead capture, CRM integration, analytics, priority support.\n\n3. Enterprise Plan - Custom pricing: Unlimited calls, all features, dedicated account manager, custom AI training, SLA guarantee.\n\nAll plans include a 14-day free trial. No credit card required to start.', keywords: ['pricing', 'plans', 'starter', 'professional', 'enterprise', 'cost'] },
      { category: 'service', title: 'Languages Supported', content: 'AI Voice Hub supports the following languages:\n- English (en)\n- Hindi (hi)\n- Telugu (te)\n- Tamil (ta)\n- Kannada (kn)\n- Marathi (mr)\n- Bengali (bn)\n\nMore languages are being added regularly. Multi-language calls can automatically detect and switch languages.', keywords: ['language', 'hindi', 'telugu', 'tamil', 'kannada', 'multilingual'] },
      { category: 'faq', title: 'How does AI calling work?', content: 'Our AI calling system uses advanced speech recognition and natural language processing:\n1. When a call is made/received, our AI assistant answers and greets the customer\n2. The AI listens to the customer query using speech-to-text\n3. It searches your knowledge base for relevant answers\n4. The AI responds naturally using text-to-speech\n5. The entire conversation is recorded and transcribed\n6. After the call, an AI summary and lead capture are automatically generated', keywords: ['how it works', 'AI', 'speech', 'recognition', 'process'] },
      { category: 'faq', title: 'Can AI handle complex queries?', content: 'Our AI is trained on your specific knowledge base and can handle most common customer queries. For complex issues it cannot resolve, it automatically triggers human handoff - transferring the call to your staff with a complete transcript of the conversation so far. You can configure handoff triggers like specific keywords.', keywords: ['complex', 'handoff', 'human', 'transfer', 'agent'] },
      { category: 'company', title: 'About TechSolutions India', content: 'TechSolutions India is a leading AI technology company based in Hyderabad, India. Founded in 2020, we specialize in AI-powered business automation solutions. Our AI Voice Hub platform has served over 500+ businesses across India, handling more than 1 million customer calls. We are backed by leading venture capital firms and have a team of 150+ engineers and AI researchers.', keywords: ['about', 'company', 'TechSolutions', 'Hyderabad', 'founded'] },
      { category: 'policy', title: 'Data Privacy & Security', content: 'We take data privacy seriously:\n- All call recordings are encrypted at rest and in transit\n- We are GDPR and PDPB (India) compliant\n- Customer data is stored in Indian data centers\n- You own all your data and can export/delete it anytime\n- API keys are stored securely and never shared\n- Regular security audits are conducted by third-party firms', keywords: ['privacy', 'security', 'GDPR', 'data', 'encryption', 'compliance'] },
      { category: 'service', title: 'CRM Integration', content: 'AI Voice Hub integrates with popular CRM systems:\n- Salesforce: Native connector available\n- HubSpot: One-click integration\n- Zoho CRM: API integration\n- Custom CRM: Webhook support for any CRM\n\nWhen a call ends, lead data, transcript, and summary are automatically pushed to your CRM. You can map fields and customize the data flow.', keywords: ['CRM', 'Salesforce', 'HubSpot', 'Zoho', 'integration', 'webhook'] },
      { category: 'faq', title: 'Setup and Onboarding', content: 'Getting started is easy:\n1. Register at app.aivoicehub.in\n2. Add your knowledge base (products, services, FAQs)\n3. Configure your AI voice and language preferences\n4. Connect your phone number (Twilio, Exotel, or use ours)\n5. Start making AI calls!\n\nOnboarding takes less than 30 minutes. Our team provides free setup support for Professional and Enterprise plans.', keywords: ['setup', 'onboarding', 'getting started', 'configure', 'quick start'] },
      { category: 'product', title: 'Call Recording & Transcripts', content: 'Every call is automatically recorded and transcribed:\n- Full call recording with download option\n- Speaker-separated transcript (Customer vs AI Assistant)\n- Timestamp for each dialogue segment\n- Searchable transcript archive\n- Export to PDF or CSV\n- Recordings stored for 90 days (configurable)\n- Transcripts stored indefinitely', keywords: ['recording', 'transcript', 'download', 'search', 'export', 'PDF'] },
    ];

    await KnowledgeBase.insertMany(kbEntries.map(e => ({ ...e, businessId: business._id, createdBy: adminUser._id, isActive: true, usageCount: randomInt(0, 50) })));
    console.log('📚 Created 10 knowledge base entries');

    // Create 30 demo calls with transcripts and summaries
    const calls = [];
    for (let i = 0; i < 30; i++) {
      const customerName = randomItem(customerNames);
      const purpose = randomItem(purposes);
      const sentiment = randomItem(sentiments);
      const status = randomItem(statuses);
      const language = randomItem(languages);
      const direction = i % 3 === 0 ? 'inbound' : 'outbound';
      const duration = status === 'completed' ? randomInt(60, 600) : randomInt(0, 30);
      const createdAt = daysAgo(randomInt(0, 30));
      const outcome = status === 'completed' ? randomItem(outcomes) : 'no-answer';

      const segments = [
        { speaker: 'ai', text: 'Hello! Thank you for contacting TechSolutions India. I am Aria, your AI assistant. How may I help you today?', timestamp: 0 },
        { speaker: 'customer', text: `Hi, I am calling about ${purpose.toLowerCase()}.`, timestamp: 6 },
        { speaker: 'ai', text: `Of course! I would be happy to help you with ${purpose.toLowerCase()}. Could you please provide me with more details?`, timestamp: 10 },
        { speaker: 'customer', text: 'Yes, I need to know the pricing and what features are included.', timestamp: 18 },
        { speaker: 'ai', text: 'Our Professional Plan at Rs.7,999 per month includes 500 AI calls, transcription, lead capture, CRM integration, and priority support. Would you like to know more?', timestamp: 24 },
        { speaker: 'customer', text: 'That sounds good. Can I get a free trial?', timestamp: 38 },
        { speaker: 'ai', text: 'Absolutely! We offer a 14-day free trial with no credit card required. I can set that up for you right now. May I have your email address?', timestamp: 43 },
      ];

      const fullText = segments.map(s => `${s.speaker === 'ai' ? 'AI Assistant' : 'Customer'}: ${s.text}`).join('\n');

      const transcript = await Transcript.create({
        callId: new mongoose.Types.ObjectId(),
        businessId: business._id,
        segments,
        fullText,
        language,
        wordCount: fullText.split(' ').length,
        duration,
        createdAt,
      });

      const summaryTexts = [
        `${customerName} inquired about ${purpose}. Customer showed ${sentiment === 'interested' ? 'high' : 'moderate'} interest and requested more information.`,
        `${customerName} called regarding ${purpose}. Issue ${status === 'completed' ? 'resolved successfully' : 'escalated for follow-up'}.`,
        `Outbound call to ${customerName} about ${purpose}. Customer ${sentiment === 'interested' ? 'very receptive' : 'was neutral'} to our offering.`,
      ];

      const summary = await Summary.create({
        callId: new mongoose.Types.ObjectId(),
        businessId: business._id,
        shortSummary: randomItem(summaryTexts),
        customerInterestLevel: sentiment === 'interested' ? 'high' : sentiment === 'happy' ? 'medium' : 'low',
        mainRequirement: purpose,
        followUpRequired: randomItem([true, true, false]),
        followUpDate: randomItem([null, new Date(Date.now() + randomInt(1, 7) * 24 * 60 * 60 * 1000)]),
        nextAction: randomItem(['Schedule product demo', 'Send pricing brochure', 'Follow up via WhatsApp', 'Book consultation call', 'Send free trial link']),
        sentiment,
        keyPoints: [`Interested in ${purpose}`, `${sentiment === 'angry' ? 'Expressed frustration' : 'Positive engagement'}`, 'Needs follow-up'],
        productsDiscussed: ['AI Voice Hub', 'Professional Plan'],
        createdAt,
      });

      const call = await Call.create({
        businessId: business._id,
        userId: adminUser._id,
        customerName,
        customerPhone: `+91 ${randomInt(70000, 99999)} ${randomInt(10000, 99999)}`,
        customerEmail: `${customerName.toLowerCase().replace(' ', '.')}@example.com`,
        direction,
        status,
        duration,
        recordingUrl: status === 'completed' ? `/uploads/recordings/call-${i + 1}.mp3` : null,
        transcriptId: transcript._id,
        summaryId: summary._id,
        language,
        purpose,
        sentiment,
        outcome,
        startTime: createdAt,
        endTime: status === 'completed' ? new Date(createdAt.getTime() + duration * 1000) : null,
        cost: status === 'completed' ? parseFloat(((duration / 60) * 0.02).toFixed(4)) : 0,
        createdAt,
      });

      await Transcript.findByIdAndUpdate(transcript._id, { callId: call._id });
      await Summary.findByIdAndUpdate(summary._id, { callId: call._id });
      calls.push(call);
    }
    console.log('📞 Created 30 demo calls');

    // Create 20 demo leads
    for (let i = 0; i < 20; i++) {
      const name = randomItem(customerNames);
      const status = randomItem(leadStatuses);
      const call = randomItem(calls);
      await Lead.create({
        businessId: business._id,
        callId: call._id,
        name,
        phone: `+91 ${randomInt(70000, 99999)} ${randomInt(10000, 99999)}`,
        email: `${name.toLowerCase().replace(' ', '.')}${randomInt(10, 99)}@gmail.com`,
        requirement: randomItem(purposes),
        budget: randomItem(['Below Rs.5,000', 'Rs.5,000-10,000', 'Rs.10,000-25,000', 'Above Rs.25,000', 'Not Specified']),
        status,
        source: randomItem(['inbound-call', 'outbound-call', 'manual', 'web-form']),
        notes: randomItem(['Interested in demo', 'Needs budget approval', 'Decision maker contacted', 'Follow-up scheduled', '']),
        followUpDate: randomItem([null, new Date(Date.now() + randomInt(1, 14) * 24 * 60 * 60 * 1000)]),
        language: randomItem(languages),
        createdAt: daysAgo(randomInt(0, 30)),
      });
    }
    console.log('👥 Created 20 demo leads');

    // Create 10 demo appointments
    const apptTypes = ['demo', 'consultation', 'clinic', 'follow-up', 'other'];
    const apptStatuses = ['scheduled', 'confirmed', 'completed', 'cancelled'];
    const times = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00'];
    for (let i = 0; i < 10; i++) {
      const name = randomItem(customerNames);
      await Appointment.create({
        businessId: business._id,
        customerName: name,
        customerPhone: `+91 ${randomInt(70000, 99999)} ${randomInt(10000, 99999)}`,
        customerEmail: `${name.toLowerCase().replace(' ', '.')}@example.com`,
        type: randomItem(apptTypes),
        date: new Date(Date.now() + randomInt(-5, 14) * 24 * 60 * 60 * 1000),
        time: randomItem(times),
        duration: randomItem([30, 45, 60]),
        status: randomItem(apptStatuses),
        notes: randomItem(['Customer wants product demo', 'Medical consultation', 'Sales follow-up', 'Technical review', '']),
        assignedTo: adminUser._id,
      });
    }
    console.log('📅 Created 10 demo appointments');

    // Create usage record for current month
    const now = new Date();
    const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    await Usage.create({
      businessId: business._id,
      month,
      year: now.getFullYear(),
      totalCalls: 47,
      totalMinutes: 312,
      aiTokensUsed: 45230,
      voiceApiCalls: 47,
      smsCount: 12,
      whatsappCount: 8,
      storageUsedMB: 234,
      estimatedCost: { calls: 6.24, ai: 1.36, sms: 0.18, storage: 0.02, total: 7.80 },
      planLimit: { calls: 500, minutes: 2500, aiTokens: 500000 },
    });

    console.log('\n✅ Seed complete!');
    console.log('📧 Login: admin@demo.com');
    console.log('🔑 Password: demo1234');
    
    if (!isMemory) {
      process.exit(0);
    }
  } catch (error) {
    console.error('❌ Seed error:', error);
    if (!isMemory) {
      process.exit(1);
    }
  }
}

if (require.main === module) {
  seed();
}

module.exports = seed;
