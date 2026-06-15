const express = require('express');
const router = express.require ? express.Router() : require('express').Router();
const { protect } = require('../middleware/auth');
const voiceController = require('../controllers/voiceController');
const webhookController = require('../controllers/webhookController');

// Secure route to initiate outbound calls from the dashboard
router.post('/outbound', protect, voiceController.makeOutboundCall);

// Secure route to init a web call record
router.post('/webcall-init', protect, voiceController.initWebCall);

// Public webhook route for Vapi.ai to send call updates
router.post('/vapi-webhook', webhookController.vapiWebhook);

module.exports = router;
