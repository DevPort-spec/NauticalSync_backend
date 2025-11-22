// src/models/Job.js
import mongoose from 'mongoose';

/**
 * @description Mongoose schema for Jobs.
 * Defines the structure of a job document in the database.
 */
const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a job title'],
    trim: true,
  },
  description: {
    type: String,
    required: [true, 'Please add a job description'],
  },
  location: {
    type: String,
    required: [true, 'Please add a location'],
  },
  department: {
    type: String,
    required: [true, 'Please add a department'],
  },
  requirements: {
    type: [String],
    required: true,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  applicants: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
}, {
  timestamps: true,
});

const Job = mongoose.model('Job', jobSchema);

export default Job;