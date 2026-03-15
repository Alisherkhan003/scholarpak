const express = require('express');
const router = express.Router();
const {
  getAlerts, createAlert, updateAlert,
  dismissAlert, deleteAlert, getDueAlerts
} = require('../controllers/alertController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', getAlerts);
router.get('/due', getDueAlerts);
router.post('/', createAlert);
router.put('/:id', updateAlert);
router.delete('/:id', dismissAlert);
router.delete('/:id/delete', deleteAlert);

module.exports = router;
