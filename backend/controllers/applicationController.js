const Application = require('../models/Application');
const Scholarship = require('../models/Scholarship');

// @desc    Get user applications
// @route   GET /api/applications
exports.getApplications = async (req, res) => {
  try {
    const applications = await Application.find({ user: req.user.id })
      .populate('scholarship', 'name provider deadline applicationUrl fundingType country type')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: applications });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Create/start tracking application
// @route   POST /api/applications
exports.createApplication = async (req, res) => {
  try {
    const { scholarshipId } = req.body;
    const scholarship = await Scholarship.findById(scholarshipId);
    if (!scholarship) {
      return res.status(404).json({ success: false, message: 'Scholarship not found' });
    }

    const existing = await Application.findOne({ user: req.user.id, scholarship: scholarshipId });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Already tracking this application' });
    }

    // Build checklist from scholarship requirements
    const checklistItems = [
      { task: 'Read scholarship requirements thoroughly' },
      { task: 'Check eligibility criteria' },
      { task: 'Prepare academic transcripts' },
      { task: 'Write Statement of Purpose (SOP)' },
      { task: 'Get recommendation letters' },
      { task: 'Prepare CV/Resume' },
      ...scholarship.requiredDocuments.map(doc => ({ task: `Prepare: ${doc}` })),
      { task: 'Submit online application form' },
      { task: 'Pay application fee (if required)' },
      { task: 'Track application status' }
    ];

    const application = await Application.create({
      user: req.user.id,
      scholarship: scholarshipId,
      deadline: scholarship.deadline,
      checklist: checklistItems
    });

    await application.populate('scholarship', 'name provider deadline applicationUrl');
    res.status(201).json({ success: true, data: application });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update application
// @route   PUT /api/applications/:id
exports.updateApplication = async (req, res) => {
  try {
    const application = await Application.findOneAndUpdate(
      { _id: req.params.id, user: req.user.id },
      req.body,
      { new: true }
    ).populate('scholarship', 'name provider deadline applicationUrl');

    if (!application) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: application });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Toggle checklist item
// @route   PUT /api/applications/:id/checklist/:itemId
exports.toggleChecklistItem = async (req, res) => {
  try {
    const application = await Application.findOne({ _id: req.params.id, user: req.user.id });
    if (!application) return res.status(404).json({ success: false, message: 'Not found' });

    const item = application.checklist.id(req.params.itemId);
    if (!item) return res.status(404).json({ success: false, message: 'Checklist item not found' });

    item.completed = !item.completed;
    item.completedAt = item.completed ? new Date() : undefined;
    await application.save();

    res.json({ success: true, data: application });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Delete application
// @route   DELETE /api/applications/:id
exports.deleteApplication = async (req, res) => {
  try {
    await Application.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    res.json({ success: true, message: 'Application removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
