const express = require('express');
const router = express.Router();
const { getUsage } = require('../controllers/usageController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', getUsage);

module.exports = router;
