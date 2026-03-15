const User = require('../models/User');
const Scholarship = require('../models/Scholarship');
const Application = require('../models/Application');
const Alert = require('../models/Alert');

// @desc  Admin dashboard stats
// @route GET /api/admin/stats
exports.getStats = async (req, res) => {
  try {
    const [
      totalUsers, totalScholarships, totalApplications, totalAlerts,
      newUsersThisMonth, activeScholarships, featuredCount,
      domesticCount, internationalCount
    ] = await Promise.all([
      User.countDocuments(),
      Scholarship.countDocuments(),
      Application.countDocuments(),
      Alert.countDocuments({ dismissed: false }),
      User.countDocuments({ createdAt: { $gte: new Date(new Date().setDate(1)) } }),
      Scholarship.countDocuments({ isActive: true }),
      Scholarship.countDocuments({ isFeatured: true }),
      Scholarship.countDocuments({ type: 'domestic' }),
      Scholarship.countDocuments({ type: 'international' }),
    ]);

    // Recent signups last 7 days
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentUsers = await User.find({ createdAt: { $gte: sevenDaysAgo } })
      .select('name email createdAt')
      .sort({ createdAt: -1 })
      .limit(5);

    // Most viewed scholarships
    const topScholarships = await Scholarship.find()
      .sort({ viewCount: -1 })
      .limit(5)
      .select('name viewCount applicationCount type');

    res.json({
      success: true,
      data: {
        totalUsers, totalScholarships, totalApplications, totalAlerts,
        newUsersThisMonth, activeScholarships, featuredCount,
        domesticCount, internationalCount,
        recentUsers, topScholarships
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc  Get all users
// @route GET /api/admin/users
exports.getUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const query = {};
    if (search) query.$or = [
      { name: new RegExp(search, 'i') },
      { email: new RegExp(search, 'i') }
    ];
    const [users, total] = await Promise.all([
      User.find(query)
        .select('-password')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit)),
      User.countDocuments(query)
    ]);
    res.json({ success: true, data: users, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc  Update user role
// @route PUT /api/admin/users/:id
exports.updateUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role: req.body.role },
      { new: true }
    ).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc  Delete user
// @route DELETE /api/admin/users/:id
exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc  Get all scholarships (admin view)
// @route GET /api/admin/scholarships
exports.getScholarships = async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const query = {};
    if (search) query.$text = { $search: search };
    const [scholarships, total] = await Promise.all([
      Scholarship.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit)),
      Scholarship.countDocuments(query)
    ]);
    res.json({ success: true, data: scholarships, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc  Create scholarship
// @route POST /api/admin/scholarships
exports.createScholarship = async (req, res) => {
  try {
    const scholarship = await Scholarship.create(req.body);
    res.status(201).json({ success: true, data: scholarship });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc  Update scholarship
// @route PUT /api/admin/scholarships/:id
exports.updateScholarship = async (req, res) => {
  try {
    const scholarship = await Scholarship.findByIdAndUpdate(
      req.params.id,
      { ...req.body, lastUpdated: Date.now() },
      { new: true, runValidators: true }
    );
    if (!scholarship) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: scholarship });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc  Delete scholarship
// @route DELETE /api/admin/scholarships/:id
exports.deleteScholarship = async (req, res) => {
  try {
    await Scholarship.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Scholarship deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc  Toggle featured
// @route PUT /api/admin/scholarships/:id/featured
exports.toggleFeatured = async (req, res) => {
  try {
    const s = await Scholarship.findById(req.params.id);
    if (!s) return res.status(404).json({ success: false, message: 'Not found' });
    s.isFeatured = !s.isFeatured;
    await s.save();
    res.json({ success: true, data: s });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc  Toggle active
// @route PUT /api/admin/scholarships/:id/active
exports.toggleActive = async (req, res) => {
  try {
    const s = await Scholarship.findById(req.params.id);
    if (!s) return res.status(404).json({ success: false, message: 'Not found' });
    s.isActive = !s.isActive;
    await s.save();
    res.json({ success: true, data: s });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
