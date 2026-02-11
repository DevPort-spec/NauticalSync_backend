import mongoose from 'mongoose';

const recruiterSchema = new mongoose.Schema({
  // Reference to User/Seafarer account
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Seafarer',
    required: true
  },
  
  // Company Information
  companyName: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true
  },
  companyRegistrationNumber: {
    type: String,
    required: true,
    trim: true
  },
  companyType: {
    type: String,
    enum: ['Shipping Company', 'Crewing Agency', 'Other'],
    required: [true, 'Company type is required']
  },
  
  // Contact Information
  companyEmail: {
    type: String,
    required: [true, 'Company email is required'],
    lowercase: true
  },
  companyPhone: {
    type: String,
    required: [true, 'Company phone is required']
  },
  website: {
    type: String,
    trim: true
  },
  
  // Address
  address: {
    street: String,
    city: String,
    state: String,
    country: {
      type: String,
      required: [true, 'Country is required']
    },
    zipCode: String
  },
  
  // Company Details
  description: {
    type: String,
    maxlength: 2000
  },
  fleetSize: {
    type: Number,
    min: 0
  },
  yearEstablished: {
    type: Number
  },
  
  // Verification
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationDate: {
    type: Date
  },
  verificationDocuments: [{
    documentType: String,
    documentUrl: String,
    uploadedDate: Date
  }],
  
  // Statistics
  totalJobsPosted: {
    type: Number,
    default: 0
  },
  activeJobs: {
    type: Number,
    default: 0
  },
  
  // Status
  status: {
    type: String,
    enum: ['Active', 'Suspended', 'Under Review'],
    default: 'Under Review'
  },
  
  // Social Media
  socialMedia: {
    linkedin: String,
    facebook: String,
    twitter: String
  }
}, {
  timestamps: true
});

// Index for searching
recruiterSchema.index({ companyName: 1, companyEmail: 1 });

export default mongoose.model('Recruiter', recruiterSchema);