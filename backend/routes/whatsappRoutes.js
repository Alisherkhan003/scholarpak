const express = require('express');
const router = express.Router();
const { testWhatsApp, subscribeWhatsApp } = require('../controllers/whatsappController');
const { protect } = require('../middleware/auth');

router.post('/test', protect, testWhatsApp);
router.put('/subscribe', protect, subscribeWhatsApp);

module.exports = router;
