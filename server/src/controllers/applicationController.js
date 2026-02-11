import Application from '../models/Application.js';
import Job from '../models/Job.js';
import Seafarer from '../models/Seafarer.js';

// @desc    Submit job application
// @route   POST /api/applications
// @access  Private (seafarer)
export const createApplication = async (req, res) => {
  try {
    const { job, seafarer, coverLetter, documents, resumeUrl, applicantInfo } = req.body;
    
    // Check if job exists and is active
    const jobPost = await Job.findById(job);
    if (!jobPost) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }
    
    if (!jobPost.isActive()) {
      return res.status(400).json({
        success: false,
        message: 'This job is no longer accepting applications'
      });
    }
    
    // Check if already applied
    const existingApplication = await Application.findOne({ job, seafarer });
    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied to this job'
      });
    }
    
    // Create application
    const application = new Application({
      job,
      seafarer,
      recruiter: jobPost.recruiter,
      coverLetter,
      documents,
      resumeUrl,
      applicantInfo
    });
    
    await application.save();
    
    // Update job application count
    jobPost.applications += 1;
    await jobPost.save();
    
    // Populate references
    await application.populate([
      { path: 'job', select: 'title rank vesselType salary' },
      { path: 'seafarer', select: 'firstName lastName email phone' },
      { path: 'recruiter', select: 'companyName companyEmail' }
    ]);
    
    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: application
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied to this job'
      });
    }
    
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

// @desc    Get all applications
// @route   GET /api/applications
// @access  Private (admin)
export const getAllApplications = async (req, res) => {
  try {
    const { status, job, seafarer, recruiter, page = 1, limit = 10 } = req.query;
    
    const filter = {};
    if (status) filter.status = status;
    if (job) filter.job = job;
    if (seafarer) filter.seafarer = seafarer;
    if (recruiter) filter.recruiter = recruiter;
    
    const applications = await Application.find(filter)
      .populate('job', 'title rank vesselType salary status')
      .populate('seafarer', 'firstName lastName email phone')
      .populate('recruiter', 'companyName companyEmail')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ appliedDate: -1 });
    
    const count = await Application.countDocuments(filter);
    
    res.json({
      success: true,
      data: applications,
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

// @desc    Get seafarer's applications
// @route   GET /api/applications/seafarer/:seafarerId
// @access  Private (seafarer owner)
export const getSeafarerApplications = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    const filter = { seafarer: req.params.seafarerId };
    if (status) filter.status = status;
    
    const applications = await Application.find(filter)
      .populate('job', 'title rank vesselType salary status recruiter')
      .populate({
        path: 'job',
        populate: {
          path: 'recruiter',
          select: 'companyName companyEmail'
        }
      })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ appliedDate: -1 });
    
    const count = await Application.countDocuments(filter);
    
    res.json({
      success: true,
      data: applications,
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

// @desc    Get recruiter's applications
// @route   GET /api/applications/recruiter/:recruiterId
// @access  Private (recruiter owner)
export const getRecruiterApplications = async (req, res) => {
  try {
    const { status, job, page = 1, limit = 10 } = req.query;
    
    const filter = { recruiter: req.params.recruiterId };
    if (status) filter.status = status;
    if (job) filter.job = job;
    
    const applications = await Application.find(filter)
      .populate('job', 'title rank vesselType salary')
      .populate('seafarer', 'firstName lastName email phone rank yearsOfExperience nationality')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ appliedDate: -1 });
    
    const count = await Application.countDocuments(filter);
    
    res.json({
      success: true,
      data: applications,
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

// @desc    Get applications for a job
// @route   GET /api/applications/job/:jobId
// @access  Private (recruiter owner)
export const getJobApplications = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    
    const filter = { job: req.params.jobId };
    if (status) filter.status = status;
    
    const applications = await Application.find(filter)
      .populate('seafarer', 'firstName lastName email phone rank yearsOfExperience nationality seamanBookNumber')
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ appliedDate: -1 });
    
    const count = await Application.countDocuments(filter);
    
    res.json({
      success: true,
      data: applications,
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

// @desc    Get application by ID
// @route   GET /api/applications/:id
// @access  Private
export const getApplicationById = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id)
      .populate('job')
      .populate('seafarer')
      .populate('recruiter', 'companyName companyEmail companyPhone')
      .populate('documents.documentId');
    
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }
    
    res.json({
      success: true,
      data: application
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Update application status
// @route   PUT /api/applications/:id/status
// @access  Private (recruiter)
export const updateApplicationStatus = async (req, res) => {
  try {
    const { status, changedBy, notes } = req.body;
    
    const application = await Application.findById(req.params.id);
    
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }
    
    await application.changeStatus(status, changedBy, notes);
    
    // Populate references
    await application.populate([
      { path: 'job', select: 'title rank' },
      { path: 'seafarer', select: 'firstName lastName email' }
    ]);
    
    res.json({
      success: true,
      message: 'Application status updated successfully',
      data: application
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Mark application as viewed
// @route   PUT /api/applications/:id/view
// @access  Private (recruiter)
export const markApplicationAsViewed = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);
    
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }
    
    await application.markAsViewed();
    
    res.json({
      success: true,
      message: 'Application marked as viewed'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Schedule interview
// @route   PUT /api/applications/:id/interview
// @access  Private (recruiter)
export const scheduleInterview = async (req, res) => {
  try {
    const { dateTime, location, type, notes } = req.body;
    
    const application = await Application.findByIdAndUpdate(
      req.params.id,
      {
        interview: {
          scheduled: true,
          dateTime,
          location,
          type,
          notes
        },
        status: 'Interview Scheduled'
      },
      { new: true }
    ).populate('job', 'title rank')
      .populate('seafarer', 'firstName lastName email phone');
    
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }
    
    res.json({
      success: true,
      message: 'Interview scheduled successfully',
      data: application
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Add recruiter note
// @route   POST /api/applications/:id/notes
// @access  Private (recruiter)
export const addRecruiterNote = async (req, res) => {
  try {
    const { note, addedBy } = req.body;
    
    const application = await Application.findById(req.params.id);
    
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }
    
    application.recruiterNotes.push({ note, addedBy });
    await application.save();
    
    res.json({
      success: true,
      message: 'Note added successfully',
      data: application
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Withdraw application
// @route   PUT /api/applications/:id/withdraw
// @access  Private (seafarer owner)
export const withdrawApplication = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);
    
    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found'
      });
    }
    
    if (application.status === 'Withdrawn') {
      return res.status(400).json({
        success: false,
        message: 'Application already withdrawn'
      });
    }
    
    application.status = 'Withdrawn';
    await application.save();
    
    res.json({
      success: true,
      message: 'Application withdrawn successfully',
      data: application
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get seafarer application statistics
// @route   GET /api/applications/seafarer/:seafarerId/statistics
// @access  Private (seafarer owner)
export const getSeafarerStatistics = async (req, res) => {
  try {
    const stats = await Application.getSeafarerStats(req.params.seafarerId);
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};

// @desc    Get recruiter application statistics
// @route   GET /api/applications/recruiter/:recruiterId/statistics
// @access  Private (recruiter owner)
export const getRecruiterStatistics = async (req, res) => {
  try {
    const stats = await Application.getRecruiterStats(req.params.recruiterId);
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
};