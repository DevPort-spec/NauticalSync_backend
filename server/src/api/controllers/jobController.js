// src/controllers/jobController.js
import Job from '../models/Job.js';
import User from '../models/User.js';

/**
 * @description Create a new job posting.
 * @route POST /api/jobs
 * @access Private (Recruiter)
 */
export const createJob = async (req, res, next) => {
  try {
    // Add createdBy from the authenticated user (recruiter)
    req.body.createdBy = req.user.id;

    const job = await Job.create(req.body);

    res.status(201).json({
      success: true,
      data: job,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * @description Get all jobs with optional filtering.
 * @route GET /api/jobs
 * @access Private
 */
export const getAllJobs = async (req, res, next) => {
  try {
    // Basic filtering (can be expanded)
    const query = req.query.search ? { title: { $regex: req.query.search, $options: 'i' } } : {};
    
    const jobs = await Job.find(query).populate('createdBy', 'name company');
    
    res.status(200).json({
      success: true,
      count: jobs.length,
      data: jobs,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

/**
 * @description Apply to a job.
 * @route POST /api/jobs/:id/apply
 * @access Private (Seafarer)
 */
export const applyToJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    // Ensure the user is a seafarer
    if (req.user.role !== 'seafarer') {
        return res.status(403).json({ success: false, message: 'Only seafarers can apply for jobs' });
    }

    // Check if already applied
    if (job.applicants.includes(req.user.id)) {
      return res.status(400).json({ success: false, message: 'You have already applied for this job' });
    }

    job.applicants.push(req.user.id);
    await job.save();

    res.status(200).json({
      success: true,
      message: 'Successfully applied for the job',
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

/**
 * @description Get all applicants for a specific job.
 * @route GET /api/jobs/:id/applicants
 * @access Private (Recruiter)
 */
export const getJobApplicants = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).populate('applicants', 'name email profile');

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    // Check if the requester is the job creator
    if (job.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to view applicants for this job' });
    }

    res.status(200).json({
      success: true,
      data: job.applicants,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};