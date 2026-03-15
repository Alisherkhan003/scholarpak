const User = require('../models/User');
const Scholarship = require('../models/Scholarship');

// @desc  Update user profile
// @route PUT /api/users/profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, profile, notifications, emailNotifications, whatsappNotifications, whatsappNumber } = req.body;
    const updateData = {};
    if (name) updateData.name = name;
    if (profile) updateData.profile = profile;
    if (notifications !== undefined) updateData.notifications = notifications;
    if (emailNotifications !== undefined) updateData.emailNotifications = emailNotifications;
    if (whatsappNotifications !== undefined) updateData.whatsappNotifications = whatsappNotifications;
    if (whatsappNumber !== undefined) updateData.whatsappNumber = whatsappNumber;

    const user = await User.findByIdAndUpdate(req.user.id, updateData, { new: true, runValidators: true });
    res.json({ success: true, user });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc  Save/unsave scholarship
// @route POST /api/users/save-scholarship/:id
exports.toggleSaveScholarship = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const scholarshipId = req.params.id;
    const index = user.savedScholarships.indexOf(scholarshipId);
    let saved;
    if (index === -1) {
      user.savedScholarships.push(scholarshipId);
      saved = true;
      await Scholarship.findByIdAndUpdate(scholarshipId, { $inc: { applicationCount: 1 } });
    } else {
      user.savedScholarships.splice(index, 1);
      saved = false;
    }
    await user.save();
    res.json({ success: true, saved, savedScholarships: user.savedScholarships });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc  Get saved scholarships
// @route GET /api/users/saved-scholarships
exports.getSavedScholarships = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('savedScholarships');
    res.json({ success: true, data: user.savedScholarships });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc  Get personalized recommendations
// @route GET /api/users/recommendations
exports.getRecommendations = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const { cgpa, field, level } = user.profile;
    const query = { isActive: true };
    if (cgpa) query['eligibility.minCGPA'] = { $lte: cgpa };
    if (field) query.fields = { $in: [new RegExp(field, 'i'), /all/i, /any/i] };
    if (level) query.level = { $in: [level, 'all'] };
    query.deadline = { $gte: new Date() };
    const recommendations = await Scholarship.find(query)
      .sort({ isFeatured: -1, deadline: 1 })
      .limit(8)
      .lean();
    res.json({ success: true, data: recommendations });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
