// src/models/Document.js
import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema({
  // Reference to Seafarer
  seafarer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Seafarer',
    required: [true, 'Seafarer reference is required']
  },
  
  // Document Type
  documentType: {
    type: String,
    required: [true, 'Document type is required'],
    enum: [
      'Certificate of Competency',
      'STCW Basic Safety Training',
      'Medical Certificate',
      'Passport',
      'Seaman Book',
      'Endorsement',
      'Flag State Certificate',
      'Tanker Familiarization',
      'Advanced Fire Fighting',
      'Ship Security Officer',
      'Maritime English Certificate',
      'Radar Navigation',
      'ARPA Certificate',
      'GMDSS Certificate',
      'Other'
    ]
  },
  
  // Document Details
  documentName: {
    type: String,
    required: [true, 'Document name is required'],
    trim: true
  },
  documentNumber: {
    type: String,
    required: [true, 'Document number is required'],
    trim: true
  },
  
  // Issuing Authority
  issuingAuthority: {
    type: String,
    required: [true, 'Issuing authority is required'],
    trim: true
  },
  issuingCountry: {
    type: String,
    trim: true
  },
  
  // Dates
  issueDate: {
    type: Date,
    required: [true, 'Issue date is required']
  },
  expiryDate: {
    type: Date,
    required: [true, 'Expiry date is required']
  },
  
  // Status
  status: {
    type: String,
    enum: ['Valid', 'Expired', 'Expiring Soon', 'Pending Renewal', 'Suspended'],
    default: function() {
      const today = new Date();
      const expiry = new Date(this.expiryDate);
      const daysUntilExpiry = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
      
      if (daysUntilExpiry < 0) return 'Expired';
      if (daysUntilExpiry <= 90) return 'Expiring Soon';
      return 'Valid';
    }
  },
  
  // File Information
  fileUrl: {
    type: String,
    trim: true
  },
  fileName: {
    type: String,
    trim: true
  },
  fileSize: {
    type: Number // in bytes
  },
  mimeType: {
    type: String
  },
  
  // Verification
  isVerified: {
    type: Boolean,
    default: false
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Seafarer'
  },
  verifiedDate: {
    type: Date
  },
  verificationNotes: {
    type: String
  },
  
  // Additional Information
  description: {
    type: String,
    trim: true
  },
  limitations: {
    type: String,
    trim: true
  },
  
  // Notifications
  reminderSent: {
    type: Boolean,
    default: false
  },
  lastReminderDate: {
    type: Date
  },
  
  // Metadata
  uploadedDate: {
    type: Date,
    default: Date.now
  },
  lastModified: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for performance
documentSchema.index({ seafarer: 1, documentType: 1 });
documentSchema.index({ expiryDate: 1 });
documentSchema.index({ status: 1 });

// Update status before saving
documentSchema.pre('save', function(next) {
  const today = new Date();
  const expiry = new Date(this.expiryDate);
  const daysUntilExpiry = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
  
  if (daysUntilExpiry < 0) {
    this.status = 'Expired';
  } else if (daysUntilExpiry <= 90) {
    this.status = 'Expiring Soon';
  } else if (this.status !== 'Suspended' && this.status !== 'Pending Renewal') {
    this.status = 'Valid';
  }
  
  this.lastModified = Date.now();
  next();
});

// Method to check if document is expiring soon
documentSchema.methods.isExpiringSoon = function(days = 90) {
  const today = new Date();
  const expiry = new Date(this.expiryDate);
  const daysUntilExpiry = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
  
  return daysUntilExpiry <= days && daysUntilExpiry > 0;
};

// Method to check if document is expired
documentSchema.methods.isExpired = function() {
  const today = new Date();
  const expiry = new Date(this.expiryDate);
  
  return expiry < today;
};

// Static method to find documents expiring soon
documentSchema.statics.findExpiringSoon = function(days = 90) {
  const today = new Date();
  const futureDate = new Date();
  futureDate.setDate(today.getDate() + days);
  
  return this.find({
    expiryDate: {
      $gte: today,
      $lte: futureDate
    },
    status: { $ne: 'Expired' }
  }).populate('seafarer', 'firstName lastName email');
};

// Static method to find expired documents
documentSchema.statics.findExpired = function() {
  const today = new Date();
  
  return this.find({
    expiryDate: { $lt: today }
  }).populate('seafarer', 'firstName lastName email');
};


const Document = mongoose.model('Document', documentSchema);

export default Document;