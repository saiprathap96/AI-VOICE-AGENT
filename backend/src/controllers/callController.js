const Call = require('../models/Call');
const Transcript = require('../models/Transcript');
const Summary = require('../models/Summary');
const Lead = require('../models/Lead');
const { v4: uuidv4 } = require('uuid');

exports.getCalls = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, sentiment, language, outcome, startDate, endDate, search } = req.query;
    const filter = { businessId: req.user.businessId };
    if (status) filter.status = status;
    if (sentiment) filter.sentiment = sentiment;
    if (language) filter.language = language;
    if (outcome) filter.outcome = outcome;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }
    if (search) filter.$or = [
      { customerName: { $regex: search, $options: 'i' } },
      { customerPhone: { $regex: search, $options: 'i' } },
    ];

    const total = await Call.countDocuments(filter);
    const calls = await Call.find(filter)
      .populate('transcriptId')
      .populate('summaryId')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({
      success: true,
      data: calls,
      pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) },
    });
  } catch (error) { next(error); }
};

exports.getCall = async (req, res, next) => {
  try {
    const call = await Call.findOne({ _id: req.params.id, businessId: req.user.businessId })
      .populate('transcriptId').populate('summaryId').populate('userId', 'name email');
    if (!call) return res.status(404).json({ success: false, message: 'Call not found' });
    res.json({ success: true, data: call });
  } catch (error) { next(error); }
};

exports.createCall = async (req, res, next) => {
  try {
    const { customerName, customerPhone, customerEmail, language, purpose, direction } = req.body;
    if (!customerPhone) return res.status(400).json({ success: false, message: 'Customer phone is required' });

    const demoSegments = [
      { speaker: 'ai', text: 'Hello! Thank you for contacting us. My name is Aria, your AI assistant. How can I help you today?', timestamp: 0 },
      { speaker: 'customer', text: `Hi, I wanted to know about ${purpose || 'your services'}.`, timestamp: 8 },
      { speaker: 'ai', text: 'Of course! We offer comprehensive solutions tailored to your business needs. Could you tell me more about what you are looking for?', timestamp: 12 },
      { speaker: 'customer', text: 'I need something that can help automate our customer calls and capture leads automatically.', timestamp: 28 },
      { speaker: 'ai', text: 'That is exactly what we specialize in! Our AI Voice Hub platform can automate calls, capture leads, generate transcripts and summaries, and integrate with your CRM. Would you like to schedule a demo?', timestamp: 35 },
      { speaker: 'customer', text: 'Yes, that sounds great. What are the pricing plans?', timestamp: 52 },
      { speaker: 'ai', text: 'We have three plans: Starter at Rs.2,999 per month for up to 100 calls, Professional at Rs.7,999 per month for up to 500 calls, and Enterprise with custom pricing for unlimited calls. Which fits your requirements best?', timestamp: 57 },
      { speaker: 'customer', text: 'The Professional plan looks interesting. Can I get a trial?', timestamp: 78 },
      { speaker: 'ai', text: 'Absolutely! I have noted your interest. Our team will reach out to set up a 14-day free trial for you. Is your email the best way to reach you?', timestamp: 84 },
    ];

    const fullText = demoSegments.map(s => `${s.speaker === 'ai' ? 'AI Assistant' : 'Customer'}: ${s.text}`).join('\n');

    const transcript = await Transcript.create({
      callId: new require('mongoose').Types.ObjectId(),
      businessId: req.user.businessId,
      segments: demoSegments,
      fullText,
      language: language || 'en',
      wordCount: fullText.split(' ').length,
      duration: 90,
    });

    const summary = await Summary.create({
      callId: new require('mongoose').Types.ObjectId(),
      businessId: req.user.businessId,
      shortSummary: `Customer inquired about ${purpose || 'services'} and showed high interest in the Professional plan. Requested a 14-day free trial.`,
      customerInterestLevel: 'high',
      mainRequirement: purpose || 'AI Voice Calling Solution',
      followUpRequired: true,
      followUpDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      nextAction: 'Send trial setup email and schedule demo call',
      sentiment: 'interested',
      keyPoints: ['Interested in Professional plan', 'Wants 14-day free trial', 'Needs lead capture automation'],
      productsDiscussed: ['Professional Plan', 'Starter Plan', 'AI Voice Hub'],
    });

    const duration = Math.floor(Math.random() * 240) + 60;
    const call = await Call.create({
      businessId: req.user.businessId,
      userId: req.user._id,
      customerName: customerName || 'Unknown Customer',
      customerPhone,
      customerEmail,
      direction: direction || 'outbound',
      status: 'completed',
      duration,
      recordingUrl: `/uploads/recordings/call-${uuidv4()}.mp3`,
      transcriptId: transcript._id,
      summaryId: summary._id,
      language: language || 'en',
      purpose: purpose || 'General Inquiry',
      sentiment: 'interested',
      outcome: 'lead-captured',
      startTime: new Date(),
      endTime: new Date(Date.now() + duration * 1000),
      cost: parseFloat(((duration / 60) * 0.02).toFixed(4)),
    });

    await Transcript.findByIdAndUpdate(transcript._id, { callId: call._id });
    await Summary.findByIdAndUpdate(summary._id, { callId: call._id });

    await Lead.create({
      businessId: req.user.businessId,
      callId: call._id,
      name: customerName || 'Unknown Customer',
      phone: customerPhone,
      email: customerEmail || '',
      requirement: purpose || 'General Inquiry',
      status: 'interested',
      source: direction === 'inbound' ? 'inbound-call' : 'outbound-call',
      language: language || 'en',
    });

    res.status(201).json({ success: true, message: 'Call initiated successfully', data: call });
  } catch (error) { next(error); }
};

exports.updateCall = async (req, res, next) => {
  try {
    const call = await Call.findOneAndUpdate(
      { _id: req.params.id, businessId: req.user.businessId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!call) return res.status(404).json({ success: false, message: 'Call not found' });
    res.json({ success: true, data: call });
  } catch (error) { next(error); }
};

exports.deleteCall = async (req, res, next) => {
  try {
    const call = await Call.findOneAndDelete({ _id: req.params.id, businessId: req.user.businessId });
    if (!call) return res.status(404).json({ success: false, message: 'Call not found' });
    res.json({ success: true, message: 'Call deleted' });
  } catch (error) { next(error); }
};
