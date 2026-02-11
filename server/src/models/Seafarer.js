// src/models/User.js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

/**
 * @description Mongoose schema for Users.
 * Defines the structure of a user document in the database.
 */
const seafarerSchema = new mongoose.Schema({
  // Authentication
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false // Don't return password by default
  },
  role: {
    type: String,
    enum: ['seafarer', 'recruiter', 'admin'],
    default: 'seafarer'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date
  },
  
  // Personal Information
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true
  },
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true
  },
  middleName: {
    type: String,
    trim: true
  },
  dateOfBirth: {
    type: Date,
    required: [true, 'Date of birth is required']
  },
  nationality: {
    type: String,
    required: [true, 'Nationality is required']
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
    required: [true, 'Gender is required']
  },
  
  // Contact Information
  phone: {
    type: String,
    required: [true, 'Phone number is required']
  },
  address: {
    street: String,
    city: String,
    state: String,
    country: String,
    zipCode: String
  },
  
  // Seafarer Identification
  seamanBookNumber: {
    type: String,
    required: [true, 'Seaman book number is required'],
    unique: true
  },
  passportNumber: {
    type: String,
    required: [true, 'Passport number is required']
  },
  passportExpiry: {
    type: Date,
    required: [true, 'Passport expiry date is required']
  },
  
  // Professional Details
  rank: {
    type: String,
    required: [true, 'Rank is required'],
    enum: ['Deck Officer', 'Engineer Officer', 'Rating', 'Catering', 'Master', 'Chief Engineer', 'Other', 'Cadet']
  },
  yearsOfExperience: {
    type: Number,
    min: 0
  },
  certificates: [{
    name: String,
    issueDate: Date,
    expiryDate: Date,
    issuingAuthority: String
  }],
  
  // Medical Information
  medicalCertificate: {
    number: String,
    issueDate: Date,
    expiryDate: Date
  },
  
  
  // Employment Status
  status: {
    type: String,
    enum: ['Active', 'Inactive', 'On Leave', 'Retired'],
    default: 'Active'
  },
  currentVessel: {
    type: String
  },
  
  // Timestamps
  registeredDate: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});


//Index for faster searches
seafarerSchema.index({ email: 1, seamanBookNumber: 1 });

// Hash password before saving
seafarerSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }
  
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
seafarerSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.password);
  } catch (error) {
    throw new Error(error);
  }
};

// Method to generate a password reset token (if needed)
seafarerSchema.methods.getResetPasswordToken = function() {
  // Implement if needed
};

export default mongoose.model('Seafarer', seafarerSchema);