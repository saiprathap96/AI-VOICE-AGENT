const Call = require('../models/Call');
const Lead = require('../models/Lead');
const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

exports.vapiWebhook = async (req, res) => {
  try {
    const payload = req.body;
    
    // Vapi sends a 'message' object containing the event type
    const messageType = payload.message?.type;

    if (messageType === 'end-of-call-report') {
      await handleEndOfCallReport(payload.message);
    } else if (messageType === 'status-update') {
      await handleStatusUpdate(payload.message);
    } else {
      console.log(`[Vapi Webhook] Unhandled event type: ${messageType}`);
    }

    // Always return 200 OK to Vapi
    res.status(200).send('OK');
  } catch (error) {
    console.error('[Vapi Webhook Error]:', error);
    res.status(500).send('Internal Server Error');
  }
};

async function handleStatusUpdate(message) {
  const vapiCallId = message.call?.id;
  const status = message.status;
  
  if (!vapiCallId) return;

  const callRecord = await Call.findOne({ vapiCallId });
  if (callRecord) {
    // Map Vapi status to our status enum
    const statusMap = {
      'queued': 'initiated',
      'ringing': 'ringing',
      'in-progress': 'in-progress',
      'ended': 'completed',
    };
    if (statusMap[status]) {
      callRecord.status = statusMap[status];
      await callRecord.save();
    }
  }
}

async function handleEndOfCallReport(message) {
  const vapiCallId = message.call?.id;
  const metadata = message.call?.assistant?.metadata;
  const internalCallId = metadata?.internalCallId;
  const businessId = metadata?.businessId;

  const recordingUrl = message.recordingUrl;
  const transcript = message.transcript;
  const summary = message.summary;
  const durationMinutes = message.call?.endedAt && message.call?.startedAt 
    ? (new Date(message.call.endedAt) - new Date(message.call.startedAt)) / 1000 
    : 0;

  let callRecord;

  if (internalCallId) {
    callRecord = await Call.findById(internalCallId);
  } else if (vapiCallId) {
    callRecord = await Call.findOne({ vapiCallId });
  }

  if (!callRecord) {
    console.log(`[Vapi Webhook] Call record not found for vapiCallId: ${vapiCallId}`);
    return;
  }

  // Use OpenAI to analyze the transcript and extract sentiment & outcome
  let sentiment = 'neutral';
  let outcome = 'information-provided';
  let shouldCreateLead = false;

  if (transcript && transcript.length > 20) {
    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `Analyze the following phone call transcript between an AI assistant and a customer.
            Return a JSON object with three keys:
            1. "sentiment": one of ["happy", "angry", "interested", "neutral", "confused"]
            2. "outcome": one of ["lead-captured", "appointment-booked", "information-provided", "complaint-raised", "follow-up-required", "not-interested"]
            3. "isLead": boolean (true if the customer expressed interest in buying or using the service).`
          },
          { role: 'user', content: transcript }
        ],
        response_format: { type: "json_object" }
      });

      const analysis = JSON.parse(completion.choices[0].message.content);
      sentiment = analysis.sentiment || 'neutral';
      outcome = analysis.outcome || 'information-provided';
      shouldCreateLead = analysis.isLead || false;
    } catch (e) {
      console.error('[OpenAI Analysis Error]:', e.message);
    }
  }

  callRecord.status = 'completed';
  callRecord.duration = durationMinutes;
  callRecord.recordingUrl = recordingUrl;
  callRecord.notes = summary;
  callRecord.sentiment = sentiment;
  callRecord.outcome = outcome;
  callRecord.endTime = message.call?.endedAt || Date.now();
  
  await callRecord.save();

  // If OpenAI determined it's a lead, create a Lead record
  if (shouldCreateLead && businessId) {
    await Lead.create({
      businessId,
      callId: callRecord._id,
      name: callRecord.customerName,
      phone: callRecord.customerPhone,
      requirement: summary ? summary.substring(0, 100) + '...' : 'Generated from call',
      source: 'outbound-call',
      status: 'new'
    });
    console.log(`[Vapi Webhook] Auto-created new Lead from call ${callRecord._id}`);
  }
}
