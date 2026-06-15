const express = require('express');
const router = express.Router();
const { getSettings, updateSettings, updateBusiness } = require('../controllers/settingsController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.route('/').get(getSettings).put(updateSettings);
router.put('/business', updateBusiness);

module.exports = router;
