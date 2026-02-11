import Job from '../models/Job.js';
import Recruiter from '../models/Recruiter.js';

// @desc    Create a new job
// @route   POST /api/jobs
// @access  Private (recruiter)
export const createJob = async (req, res) => {
  try {
    const job = new Job(req.body);
    await job.save();
    
    // Update recruiter statistics
    await Recruiter.findByIdAndUpdate(job.recruiter, {
      $inc: { totalJobsPosted: 1, activeJobs: 1 }
    });
    
    // Populate references
    await job.populate([
      { path: 'recruiter', select: 'companyName companyEmail' },
      { path: 'postedBy', select: 'firstName lastName email' }
    ]);
    
    res.status(201).json({
      success: true,
      message: 'Job posted successfully',
      data: job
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

// @desc    Get all jobs
// @route   GET /api/jobs
// @access  Public
export const getAllJobs = async (req, res) => {
  try {
    const {
      status = 'Active',
      rank,
      vesselType,
      recruiter,
      minSalary,
      maxSalary,
      page = 1,
      limit = 10,
      sortBy = 'postedDate',
      order = 'desc'
    } = req.query;
    
    // Build filter
    const filter = {};
    if (status) filter.status = status;
    if (rank) filter.rank = rank;
    if (vesselType) filter.vesselType = vesselType;
    if (recruiter) filter.recruiter = recruiter;
    if (minSalary || maxSalary) {
      filter['salary.amount'] = {};
      if (minSalary) filter['salary.amount'].$gte = Number(minSalary);
      if (maxSalary) filter['salary.amount'].$lte = Number(maxSalary);
    }
    
    // Build sort
    const sortOrder = order === 'desc' ? -1 : 1;
    const sort = { [sortBy]: sortOrder };
    
    const jobs = await Job.find(filter)
      .populate('recruiter', 'companyName companyEmail address.country isVerified')
      .populate('postedBy', 'firstName lastName')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort(sort);
    
    const count = await Job.countDocuments(filter);
    
    res.json({
      success: true,
      data: jobs,
      totalPages: Math.ceil(count / limit),
      currentPage: Number(page),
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

// @desc    Get active jobs
// @route   GET /api/jobs/active
// @access  Public
export const getActiveJobs = async (req, res) => {
  try {
    const { rank, vesselType, page = 1, limit = 10 } = req.query;
    
    const filter = {};
    if (rank) filter.rank = rank;
    if (vesselType) filter.vesselType = vesselType;
    
    const jobs = await Job.findActive(filter)
      .limit(limit * 1)
      .skip((page - 1) * limit);
    
    const count = await Job.countDocuments({
      ...filter,
      status: 'Active',
      applicationDeadline: { $gte: new Date() }
    });
    
    res.json({
      success: true,
      data: jobs,
      totalPages: Math.ceil(count / limit),
      currentPage: Number(page),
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

// @desc    Get job by ID
// @route   GET /api/jobs/:id
// @access  Public
export const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('recruiter', 'companyName companyEmail companyPhone website address description isVerified')
      .populate('postedBy', 'firstName lastName email');
    
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }
    
    // Increment view count
    job.views += 1;
    await job.save();
    
    res.json({
      success: true,
      data: job
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get jobs by recruiter
// @route   GET /api/jobs/recruiter/:recruiterId
// @access  Private
export const getJobsByRecruiter = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    const filter = { recruiter: req.params.recruiterId };
    if (status) filter.status = status;
    
    const jobs = await Job.find(filter)
      .populate('postedBy', 'firstName lastName')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ postedDate: -1 });
    
    const count = await Job.countDocuments(filter);
    
    res.json({
      success: true,
      data: jobs,
      totalPages: Math.ceil(count / limit),
      currentPage: Number(page),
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

// @desc    Update job
// @route   PUT /api/jobs/:id
// @access  Private (recruiter owner)
export const updateJob = async (req, res) => {
  try {
    const job = await Job.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('recruiter', 'companyName companyEmail');
    
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Job updated successfully',
      data: job
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Delete job
// @route   DELETE /api/jobs/:id
// @access  Private (recruiter owner or admin)
export const deleteJob = async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }
    
    // Update recruiter statistics
    if (job.status === 'Active') {
      await Recruiter.findByIdAndUpdate(job.recruiter, {
        $inc: { activeJobs: -1 }
      });
    }
    
    res.json({
      success: true,
      message: 'Job deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Close job
// @route   PUT /api/jobs/:id/close
// @access  Private (recruiter owner)
export const closeJob = async (req, res) => {
  try {
    const job = await Job.findByIdAndUpdate(
      req.params.id,
      { status: 'Closed' },
      { new: true }
    );
    
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }
    
    // Update recruiter statistics
    await Recruiter.findByIdAndUpdate(job.recruiter, {
      $inc: { activeJobs: -1 }
    });
    
    res.json({
      success: true,
      message: 'Job closed successfully',
      data: job
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Search jobs
// @route   GET /api/jobs/search/:query
// @access  Public
export const searchJobs = async (req, res) => {
  try {
    const searchQuery = req.params.query;
    
    const jobs = await Job.find({
      status: 'Active',
      $or: [
        { title: { $regex: searchQuery, $options: 'i' } },
        { rank: { $regex: searchQuery, $options: 'i' } },
        { vesselType: { $regex: searchQuery, $options: 'i' } },
        { description: { $regex: searchQuery, $options: 'i' } }
      ]
    })
    .populate('recruiter', 'companyName companyEmail')
    .sort({ postedDate: -1 })
    .limit(20);
    
    res.json({
      success: true,
      data: jobs,
      count: jobs.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get job statistics
// @route   GET /api/jobs/statistics/overview
// @access  Public
export const getJobStatistics = async (req, res) => {
  try {
    const totalJobs = await Job.countDocuments();
    const activeJobs = await Job.countDocuments({ status: 'Active', applicationDeadline: { $gte: new Date() } });
    const closedJobs = await Job.countDocuments({ status: 'Closed' });
    const expiredJobs = await Job.countDocuments({ status: 'Expired' });
    
    // Jobs by rank
    const jobsByRank = await Job.aggregate([
      { $match: { status: 'Active' } },
      { $group: { _id: '$rank', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    // Jobs by vessel type
    const jobsByVessel = await Job.aggregate([
      { $match: { status: 'Active' } },
      { $group: { _id: '$vesselType', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    res.json({
      success: true,
      data: {
        total: totalJobs,
        active: activeJobs,
        closed: closedJobs,
        expired: expiredJobs,
        byRank: jobsByRank,
        byVesselType: jobsByVessel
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