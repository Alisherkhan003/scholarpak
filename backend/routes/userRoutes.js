const express = require('express');
const router = express.Router();
const {
  updateProfile, toggleSaveScholarship,
  getSavedScholarships, getRecommendations
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.put('/profile', updateProfile);
router.post('/save-scholarship/:id', toggleSaveScholarship);
router.get('/saved-scholarships', getSavedScholarships);
router.get('/recommendations', getRecommendations);

module.exports = router;
