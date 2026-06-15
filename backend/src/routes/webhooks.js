const express = require('express');
const router = express.Router();

// Currently webhooks are handled in the voice router
// const { handleCallWebhook, handleWhatsAppWebhook, handleVapiWebhook } = require('../controllers/webhookController');
// router.post('/call', handleCallWebhook);
// router.post('/whatsapp', handleWhatsAppWebhook);
// router.post('/vapi', handleVapiWebhook);

module.exports = router;
