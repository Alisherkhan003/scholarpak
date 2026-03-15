const express = require('express');
const router = express.Router();
const {
  getApplications, createApplication, updateApplication,
  toggleChecklistItem, deleteApplication
} = require('../controllers/applicationController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', getApplications);
router.post('/', createApplication);
router.put('/:id', updateApplication);
router.put('/:id/checklist/:itemId', toggleChecklistItem);
router.delete('/:id', deleteApplication);

module.exports = router;
