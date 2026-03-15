const Scholarship = require('../models/Scholarship');

// @desc    Get all scholarships with filters
// @route   GET /api/scholarships
exports.getScholarships = async (req, res) => {
  try {
    const {
      type, field, level, cgpa, fundingType,
      country, search, page = 1, limit = 12,
      sortBy = 'deadline', featured
    } = req.query;

    const query = { isActive: true };

    if (type) query.type = type;
    if (fundingType) query.fundingType = fundingType;
    if (country) query.country = new RegExp(country, 'i');
    if (featured === 'true') query.isFeatured = true;

    if (field) {
      query.fields = { $in: [new RegExp(field, 'i')] };
    }
    if (level) {
      query.level = { $in: [level, 'all'] };
    }
    if (cgpa) {
      query['eligibility.minCGPA'] = { $lte: parseFloat(cgpa) };
    }
    if (search) {
      query.$text = { $search: search };
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    let sortOptions = {};
    if (sortBy === 'deadline') sortOptions = { deadline: 1 };
    else if (sortBy === 'newest') sortOptions = { createdAt: -1 };
    else if (sortBy === 'popular') sortOptions = { viewCount: -1 };

    const [scholarships, total] = await Promise.all([
      Scholarship.find(query)
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Scholarship.countDocuments(query)
    ]);

    res.json({
      success: true,
      data: scholarships,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('getScholarships error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get single scholarship
// @route   GET /api/scholarships/:id
exports.getScholarship = async (req, res) => {
  try {
    const scholarship = await Scholarship.findById(req.params.id);
    if (!scholarship) {
      return res.status(404).json({ success: false, message: 'Scholarship not found' });
    }
    scholarship.viewCount += 1;
    await scholarship.save();
    res.json({ success: true, data: scholarship });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Check eligibility
// @route   POST /api/scholarships/:id/check-eligibility
exports.checkEligibility = async (req, res) => {
  try {
    const { cgpa, field, level, gender, age } = req.body;
    const scholarship = await Scholarship.findById(req.params.id);

    if (!scholarship) {
      return res.status(404).json({ success: false, message: 'Scholarship not found' });
    }

    const results = [];
    let eligible = true;

    // CGPA check
    if (cgpa !== undefined && scholarship.eligibility.minCGPA > 0) {
      const cgpaCheck = parseFloat(cgpa) >= scholarship.eligibility.minCGPA;
      results.push({
        criterion: 'CGPA',
        required: `Minimum ${scholarship.eligibility.minCGPA}`,
        provided: cgpa,
        passed: cgpaCheck
      });
      if (!cgpaCheck) eligible = false;
    }

    // Field check
    if (field && scholarship.fields.length > 0) {
      const fieldCheck = scholarship.fields.some(f =>
        f.toLowerCase().includes(field.toLowerCase()) ||
        field.toLowerCase().includes(f.toLowerCase()) ||
        f.toLowerCase() === 'all fields' || f.toLowerCase() === 'any'
      );
      results.push({
        criterion: 'Field of Study',
        required: scholarship.fields.join(', '),
        provided: field,
        passed: fieldCheck
      });
      if (!fieldCheck) eligible = false;
    }

    // Level check
    if (level && scholarship.level.length > 0) {
      const levelCheck = scholarship.level.includes(level) || scholarship.level.includes('all');
      results.push({
        criterion: 'Academic Level',
        required: scholarship.level.join(', '),
        provided: level,
        passed: levelCheck
      });
      if (!levelCheck) eligible = false;
    }

    // Gender check
    if (gender && scholarship.eligibility.gender !== 'any') {
      const genderCheck = scholarship.eligibility.gender === gender;
      results.push({
        criterion: 'Gender',
        required: scholarship.eligibility.gender,
        provided: gender,
        passed: genderCheck
      });
      if (!genderCheck) eligible = false;
    }

    // Deadline check
    const deadlineCheck = !scholarship.deadline || new Date(scholarship.deadline) > new Date();
    const daysLeft = scholarship.deadline
      ? Math.ceil((new Date(scholarship.deadline) - new Date()) / (1000 * 60 * 60 * 24))
      : null;

    res.json({
      success: true,
      data: {
        eligible,
        score: Math.round((results.filter(r => r.passed).length / Math.max(results.length, 1)) * 100),
        results,
        deadlineOpen: deadlineCheck,
        daysLeft,
        scholarship: {
          name: scholarship.name,
          deadline: scholarship.deadline,
          applicationUrl: scholarship.applicationUrl
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Get scholarship stats
// @route   GET /api/scholarships/stats
exports.getStats = async (req, res) => {
  try {
    const [total, domestic, international, active, deadlineSoon] = await Promise.all([
      Scholarship.countDocuments(),
      Scholarship.countDocuments({ type: 'domestic' }),
      Scholarship.countDocuments({ type: 'international' }),
      Scholarship.countDocuments({ isActive: true }),
      Scholarship.countDocuments({
        deadline: {
          $gte: new Date(),
          $lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        }
      })
    ]);

    res.json({
      success: true,
      data: { total, domestic, international, active, deadlineSoon }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// @desc    Create scholarship (Admin)
// @route   POST /api/scholarships
exports.createScholarship = async (req, res) => {
  try {
    const scholarship = await Scholarship.create(req.body);
    res.status(201).json({ success: true, data: scholarship });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Update scholarship (Admin)
// @route   PUT /api/scholarships/:id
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
