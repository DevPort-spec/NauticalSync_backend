import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
  // Posted by
  recruiter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Recruiter',
    required: [true, 'Recruiter is required']
  },
  // postedBy: {
  //   type: mongoose.Schema.Types.ObjectId,
  //   ref: 'Seafarer',
  //   required: [true, 'Posted by user is required']
  // },
  
  // Job Details
  title: {
    type: String,
    required: [true, 'Job title is required'],
    trim: true
  },
  rank: {
    type: String,
    required: [true, 'Rank is required'],
    enum: [
      'Master',
      'Chief Officer',
      'Second Officer',
      'Third Officer',
      'Deck Cadet',
      'Chief Engineer',
      'Second Engineer',
      'Third Engineer',
      'Fourth Engineer',
      'Engine Cadet',
      'Bosun',
      'Able Seaman',
      'Ordinary Seaman',
      'Chief Cook',
      'Cook',
      'Messman',
      'Electrician',
      'Fitter',
      'Pumpman',
      'Oiler',
      'Wiper',
      'Other'
    ]
  },
  
  // Vessel Information
  vesselType: {
    type: String,
    required: [true, 'Vessel type is required'],
    enum: [
      'Bulk Carrier',
      'Container Ship',
      'Tanker',
      'Oil Tanker',
      'Chemical Tanker',
      'LNG Carrier',
      'LPG Carrier',
      'Cruise Ship',
      'Passenger Ship',
      'Cargo Ship',
      'Ro-Ro',
      'Reefer',
      'Offshore Support Vessel',
      'Supply Vessel',
      'Tug Boat',
      'Dredger',
      'Other'
    ]
  },
  vesselName: {
    type: String,
    trim: true
  },
  vesselFlag: {
    type: String,
    trim: true
  },
  vesselDWT: {
    type: Number
  },
  vesselGRT: {
    type: Number
  },
  
  // Contract Details
  contractDuration: {
    type: Number, // in months
    required: [true, 'Contract duration is required']
  },
  salary: {
    currency: {
      type: String,
      default: 'USD'
    },
    amount: {
      type: Number,
      required: [true, 'Salary is required']
    },
    period: {
      type: String,
      enum: ['Monthly', 'Daily', 'Contract'],
      default: 'Monthly'
    }
  },
  
  // Requirements
  requirements: {
    minimumExperience: {
      type: Number, // in years
      default: 0
    },
    requiredCertificates: [{
      type: String
    }],
    nationality: [{
      type: String
    }],
    ageRange: {
      min: Number,
      max: Number
    },
    education: {
      type: String
    }
  },
  
  // Job Description
  description: {
    type: String,
    required: [true, 'Job description is required'],
    maxlength: 5000
  },
  responsibilities: [{
    type: String
  }],
  benefits: [{
    type: String
  }],
  
  // Location & Travel
  joiningPort: {
    type: String
  },
  tradingArea: {
    type: String
  },
  
  // Application Details
  numberOfPositions: {
    type: Number,
    default: 1,
    min: 1
  },
  applicationDeadline: {
    type: Date,
    required: [true, 'Application deadline is required']
  },
  
  // Status
  status: {
    type: String,
    enum: ['Active', 'Closed', 'Filled', 'Expired', 'Draft'],
    default: 'Active'
  },
  
  // Statistics
  views: {
    type: Number,
    default: 0
  },
  applications: {
    type: Number,
    default: 0
  },
  
  // Dates
  joiningDate: {
    type: Date
  },
  postedDate: {
    type: Date,
    default: Date.now
  },
  
  // Featured/Priority
  isFeatured: {
    type: Boolean,
    default: false
  },
  priority: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Indexes
jobSchema.index({ recruiter: 1, status: 1 });
jobSchema.index({ rank: 1, vesselType: 1 });
jobSchema.index({ postedDate: -1 });
jobSchema.index({ applicationDeadline: 1 });

// Auto-expire jobs past deadline
jobSchema.pre('save', function(next) {
  if (this.applicationDeadline < new Date() && this.status === 'Active') {
    this.status = 'Expired';
  }
  next();
});

// Method to check if job is still accepting applications
jobSchema.methods.isActive = function() {
  return this.status === 'Active' && this.applicationDeadline > new Date();
};

// Static method to find active jobs
jobSchema.statics.findActive = function(filter = {}) {
  return this.find({
    ...filter,
    status: 'Active',
    applicationDeadline: { $gte: new Date() }
  }).populate('recruiter', 'companyName companyEmail')
    .populate('postedBy', 'firstName lastName email')
    .sort({ postedDate: -1 });
};

export default mongoose.model('Job', jobSchema);