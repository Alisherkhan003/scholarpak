const express = require('express');
const router = express.Router();
const {
  getStats, getUsers, updateUser, deleteUser,
  getScholarships, createScholarship, updateScholarship,
  deleteScholarship, toggleFeatured, toggleActive
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/auth');

// All routes require auth + admin role
router.use(protect, admin);

router.get('/stats', getStats);
router.get('/users', getUsers);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.get('/scholarships', getScholarships);
router.post('/scholarships', createScholarship);
router.put('/scholarships/:id', updateScholarship);
router.delete('/scholarships/:id', deleteScholarship);
router.put('/scholarships/:id/featured', toggleFeatured);
router.put('/scholarships/:id/active', toggleActive);

module.exports = router;
