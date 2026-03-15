const Alert = require('../models/Alert');
const Scholarship = require('../models/Scholarship');

// @desc  Get all alerts for user
// @route GET /api/alerts
exports.getAlerts = async (req, res) => {
  try {
    const alerts = await Alert.find({ user: req.user.id, dismissed: false })
      .populate('scholarship', 'name provider deadline applicationUrl country fundingType')
      .sort({ alertDate: 1 });

    // Mark which ones are due soon (within 24 hours)
    const now = new Date();
    const enriched = alerts.map(a => ({
      ...a.toObject(),
      isDue: new Date(a.alertDate) <= new Date(now.getTime() + 24 * 60 * 60 * 1000),
      isOverdue: new Date(a.alertDate) < now,
      daysUntilAlert: Math.ceil((new Date(a.alertDate) - now) / (1000 * 60 * 60 * 24))
    }));

    res.json({ success: true, data: enriched, total: enriched.length });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc  Create alert
// @route POST /api/alerts
exports.createAlert = async (req, res) => {
  try {
    const { scholarshipId, alertDate, message, type } = req.body;

    if (!scholarshipId || !alertDate) {
      return res.status(400).json({ success: false, message: 'Scholarship and alert date are required' });
    }

    const scholarship = await Scholarship.findById(scholarshipId);
    if (!scholarship) {
      return res.status(404).json({ success: false, message: 'Scholarship not found' });
    }

    // Check for duplicate
    const existing = await Alert.findOne({
      user: req.user.id,
      scholarship: scholarshipId,
      dismissed: false
    });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Alert already exists for this scholarship' });
    }

    const alert = await Alert.create({
      user: req.user.id,
      scholarship: scholarshipId,
      alertDate: new Date(alertDate),
      message: message || `Reminder: Apply for ${scholarship.name}`,
      type: type || 'custom'
    });

    await alert.populate('scholarship', 'name provider deadline applicationUrl country fundingType');

    res.status(201).json({ success: true, data: alert });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc  Update alert
// @route PUT /api/alerts/:id
exports.updateAlert = async (req, res) => {
  try {
    const alert = await Alert.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      { new: true }
    ).populate('scholarship', 'name provider deadline applicationUrl country fundingType');

    if (!alert) return res.status(404).json({ success: false, message: 'Alert not found' });
    res.json({ success: true, data: alert });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc  Dismiss alert
// @route DELETE /api/alerts/:id
exports.dismissAlert = async (req, res) => {
  try {
    await Alert.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      { dismissed: true }
    );
    res.json({ success: true, message: 'Alert dismissed' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc  Delete alert permanently
// @route DELETE /api/alerts/:id/delete
exports.deleteAlert = async (req, res) => {
  try {
    await Alert.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    res.json({ success: true, message: 'Alert deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc  Get due alerts (for notification bell)
// @route GET /api/alerts/due
exports.getDueAlerts = async (req, res) => {
  try {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const alerts = await Alert.find({
      user: req.user.id,
      dismissed: false,
      alertDate: { $lte: tomorrow }
    }).populate('scholarship', 'name provider deadline applicationUrl');

    res.json({ success: true, data: alerts, count: alerts.length });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
