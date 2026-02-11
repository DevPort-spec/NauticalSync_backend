import Recruiter from '../models/Recruiter.js';
import Seafarer from '../models/Seafarer.js';

// @desc    Create recruiter profile
// @route   POST /api/recruiters
// @access  Private (recruiter role)
export const createRecruiter = async (req, res) => {
  try {
    const recruiter = new Recruiter(req.body);
    await recruiter.save();
    
    // Populate user info
    await recruiter.populate('user', 'firstName lastName email role');
    
    // Update user role to recruiter if not already
    await Seafarer.findByIdAndUpdate(recruiter.user, { role: 'recruiter' });
    
    res.status(201).json({
      success: true,
      message: 'Recruiter profile created successfully',
      data: recruiter
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: messages
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get all recruiters
// @route   GET /api/recruiters
// @access  Public
export const getAllRecruiters = async (req, res) => {
  try {
    const { status, isVerified, country, page = 1, limit = 10 } = req.query;
    
    const filter = {};
    if (status) filter.status = status;
    if (isVerified !== undefined) filter.isVerified = isVerified === 'true';
    if (country) filter['address.country'] = country;
    
    const recruiters = await Recruiter.find(filter)
      .populate('user', 'firstName lastName email')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });
    
    const count = await Recruiter.countDocuments(filter);
    
    res.json({
      success: true,
      data: recruiters,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      total: count
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get recruiter by ID
// @route   GET /api/recruiters/:id
// @access  Public
export const getRecruiterById = async (req, res) => {
  try {
    const recruiter = await Recruiter.findById(req.params.id)
      .populate('user', 'firstName lastName email phone');
    
    if (!recruiter) {
      return res.status(404).json({
        success: false,
        message: 'Recruiter not found'
      });
    }
    
    res.json({
      success: true,
      data: recruiter
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get recruiter by user ID
// @route   GET /api/recruiters/user/:userId
// @access  Private
export const getRecruiterByUserId = async (req, res) => {
  try {
    const recruiter = await Recruiter.findOne({ user: req.params.userId })
      .populate('user', 'firstName lastName email phone');
    
    if (!recruiter) {
      return res.status(404).json({
        success: false,
        message: 'Recruiter profile not found'
      });
    }
    
    res.json({
      success: true,
      data: recruiter
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Update recruiter profile
// @route   PUT /api/recruiters/:id
// @access  Private (recruiter owner)
export const updateRecruiter = async (req, res) => {
  try {
    const recruiter = await Recruiter.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('user', 'firstName lastName email');
    
    if (!recruiter) {
      return res.status(404).json({
        success: false,
        message: 'Recruiter not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Recruiter profile updated successfully',
      data: recruiter
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Delete recruiter profile
// @route   DELETE /api/recruiters/:id
// @access  Private (admin only)
export const deleteRecruiter = async (req, res) => {
  try {
    const recruiter = await Recruiter.findByIdAndDelete(req.params.id);
    
    if (!recruiter) {
      return res.status(404).json({
        success: false,
        message: 'Recruiter not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Recruiter profile deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Verify recruiter
// @route   PUT /api/recruiters/:id/verify
// @access  Private (admin)
export const verifyRecruiter = async (req, res) => {
  try {
    const recruiter = await Recruiter.findByIdAndUpdate(
      req.params.id,
      {
        isVerified: true,
        verificationDate: Date.now(),
        status: 'Active'
      },
      { new: true }
    );
    
    if (!recruiter) {
      return res.status(404).json({
        success: false,
        message: 'Recruiter not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Recruiter verified successfully',
      data: recruiter
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get recruiter statistics
// @route   GET /api/recruiters/:id/statistics
// @access  Private
export const getRecruiterStatistics = async (req, res) => {
  try {
    const recruiter = await Recruiter.findById(req.params.id);
    
    if (!recruiter) {
      return res.status(404).json({
        success: false,
        message: 'Recruiter not found'
      });
    }
    
    res.json({
      success: true,
      data: {
        totalJobsPosted: recruiter.totalJobsPosted,
        activeJobs: recruiter.activeJobs,
        isVerified: recruiter.isVerified,
        status: recruiter.status
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};