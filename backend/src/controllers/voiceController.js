const axios = require('axios');
const Call = require('../models/Call');

exports.makeOutboundCall = async (req, res) => {
  try {
    const { customerPhone, customerName, purpose, context } = req.body;
    
    if (!customerPhone) {
      return res.status(400).json({ success: false, message: 'Customer phone number is required.' });
    }

    const vapiKey = process.env.VAPI_PRIVATE_KEY;
    const vapiPhoneNumberId = process.env.VAPI_PHONE_NUMBER_ID;

    if (!vapiKey || !vapiPhoneNumberId) {
      return res.status(500).json({ success: false, message: 'Vapi credentials are not configured on the server.' });
    }

    // Strip all spaces and non-numeric characters (except the + sign)
    let formattedPhone = customerPhone.replace(/[^\d+]/g, '');
    
    // If they forgot the + but included country code (e.g. 919876543210)
    // Or if they just put 10 digits (assume +91 as default for this demo)
    if (!formattedPhone.startsWith('+')) {
      if (formattedPhone.length === 10) {
        formattedPhone = '+91' + formattedPhone;
      } else {
        formattedPhone = '+' + formattedPhone;
      }
    }

    // 1. Create a Call record in DB with 'initiated' status
    const callRecord = await Call.create({
      businessId: req.user.businessId,
      customerName: customerName || 'Unknown',
      customerPhone: formattedPhone,
      direction: 'outbound',
      status: 'initiated',
      purpose: purpose || 'General Inquiry',
      userId: req.user._id,
    });

    // 2. Build the System Prompt
    // In a real app, we would fetch the Business KnowledgeBase here and inject it
    const systemPrompt = `You are a helpful AI Voice Assistant calling on behalf of the business.
Your primary goal is: ${purpose || 'to assist the customer'}.
The customer's name is ${customerName || 'there'}.

Context for the call:
${context || 'No additional context provided.'}

Guidelines:
- Be polite, concise, and sound as human as possible.
- If the user asks something you don't know, apologize and offer to have a human follow up.
- Try to gently guide the conversation toward the primary goal.`;

    // 3. Hit Vapi API to trigger the outbound call
    const payload = {
      phoneNumberId: vapiPhoneNumberId,
      customer: {
        number: formattedPhone,
        name: customerName,
      },
      assistant: {
        model: {
          provider: 'openai',
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: systemPrompt,
            },
          ],
        },
        voice: {
          provider: '11labs',
          voiceId: 'burt', // Default voice, could be customized
        },
        firstMessage: `Hi ${customerName ? customerName : 'there'}! I'm calling from the business. How are you doing today?`,
        // We inject our internal call ID into the metadata so Vapi returns it in webhooks!
        metadata: {
          internalCallId: callRecord._id.toString(),
          businessId: req.user.businessId.toString()
        }
      },
    };

    const response = await axios.post('https://api.vapi.ai/call/phone', payload, {
      headers: {
        Authorization: `Bearer ${vapiKey}`,
        'Content-Type': 'application/json',
      },
    });

    // 4. Update the call record with Vapi's call ID
    callRecord.vapiCallId = response.data.id;
    callRecord.status = 'ringing';
    await callRecord.save();

    res.status(200).json({
      success: true,
      message: 'Call initiated successfully',
      data: callRecord,
    });
  } catch (error) {
    console.error('Outbound Call Error:', error?.response?.data || error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to initiate outbound call',
      error: error?.response?.data || error.message,
    });
  }
};

exports.initWebCall = async (req, res) => {
  try {
    const { customerName, customerEmail, purpose, context } = req.body;

    const callRecord = await Call.create({
      businessId: req.user.businessId,
      customerName: customerName || 'Web Tester',
      customerPhone: 'Web Call',
      customerEmail: customerEmail || null,
      direction: 'inbound', // Treating web calls as inbound interactions
      status: 'initiated',
      purpose: purpose || 'General Inquiry',
      userId: req.user._id,
    });

    res.status(200).json({
      success: true,
      data: callRecord
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to init web call' });
  }
};
