const express = require('express');
const router = express.Router();
const {
  getScholarships, getScholarship, checkEligibility,
  getStats, createScholarship, updateScholarship
} = require('../controllers/scholarshipController');
const { protect, admin } = require('../middleware/auth');

router.get('/stats', getStats);
router.get('/', getScholarships);
router.get('/:id', getScholarship);
router.post('/:id/check-eligibility', checkEligibility);
router.post('/', protect, admin, createScholarship);
router.put('/:id', protect, admin, updateScholarship);

module.exports = router;
