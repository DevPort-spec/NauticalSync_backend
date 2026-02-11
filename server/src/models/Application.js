import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  // References
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: [true, 'Job is required']
  },
  seafarer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Seafarer',
    required: [true, 'Seafarer is required']
  },
  recruiter: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Recruiter',
    required: [true, 'Recruiter is required']
  },
  
  // Application Details
  coverLetter: {
    type: String,
    maxlength: 2000
  },
  
  // Seafarer Information at time of application
  applicantInfo: {
    firstName: String,
    lastName: String,
    email: String,
    phone: String,
    currentRank: String,
    yearsOfExperience: Number,
    nationality: String,
    availableFrom: Date
  },
  
  // Documents submitted with application
  documents: [{
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Document'
    },
    documentType: String,
    documentName: String
  }],
  
  // CV/Resume
  resumeUrl: {
    type: String
  },
  
  // Application Status
  status: {
    type: String,
    enum: [
      'Submitted',
      'Under Review',
      'Shortlisted',
      'Interview Scheduled',
      'Interviewed',
      'Offer Extended',
      'Accepted',
      'Rejected',
      'Withdrawn'
    ],
    default: 'Submitted'
  },
  
  // Status History
  statusHistory: [{
    status: String,
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Seafarer'
    },
    changedAt: {
      type: Date,
      default: Date.now
    },
    notes: String
  }],
  
  // Interview Details
  interview: {
    scheduled: {
      type: Boolean,
      default: false
    },
    dateTime: Date,
    location: String,
    type: {
      type: String,
      enum: ['In-Person', 'Video Call', 'Phone Call', 'Other']
    },
    notes: String
  },
  
  // Recruiter Notes
  recruiterNotes: [{
    note: String,
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Seafarer'
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  
  // Rating (by recruiter)
  rating: {
    type: Number,
    min: 1,
    max: 5
  },
  
  // Rejection Reason
  rejectionReason: {
    type: String
  },
  
  // Dates
  appliedDate: {
    type: Date,
    default: Date.now
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  
  // Flags
  isViewed: {
    type: Boolean,
    default: false
  },
  viewedAt: {
    type: Date
  },
  isFavorite: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Compound index to prevent duplicate applications
applicationSchema.index({ job: 1, seafarer: 1 }, { unique: true });

// Other indexes
applicationSchema.index({ recruiter: 1, status: 1 });
applicationSchema.index({ seafarer: 1, appliedDate: -1 });
applicationSchema.index({ status: 1, appliedDate: -1 });

// Update lastUpdated on save
applicationSchema.pre('save', function(next) {
  this.lastUpdated = Date.now();
  next();
});

// Method to add status change
applicationSchema.methods.changeStatus = function(newStatus, changedBy, notes = '') {
  this.status = newStatus;
  this.statusHistory.push({
    status: newStatus,
    changedBy,
    notes
  });
  return this.save();
};

// Method to mark as viewed
applicationSchema.methods.markAsViewed = function() {
  if (!this.isViewed) {
    this.isViewed = true;
    this.viewedAt = Date.now();
    return this.save();
  }
  return Promise.resolve(this);
};

// Static method to get application statistics for a recruiter
applicationSchema.statics.getRecruiterStats = async function(recruiterId) {
  const stats = await this.aggregate([
    { $match: { recruiter: mongoose.Types.ObjectId(recruiterId) } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);
  
  return stats.reduce((acc, { _id, count }) => {
    acc[_id] = count;
    return acc;
  }, {});
};

// Static method to get application statistics for a seafarer
applicationSchema.statics.getSeafarerStats = async function(seafarerId) {
  const stats = await this.aggregate([
    { $match: { seafarer: mongoose.Types.ObjectId(seafarerId) } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);
  
  return stats.reduce((acc, { _id, count }) => {
    acc[_id] = count;
    return acc;
  }, {});
};

export default mongoose.model('Application', applicationSchema);