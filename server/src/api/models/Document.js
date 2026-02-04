// src/models/Document.js
import mongoose from 'mongoose';

/**
 * @description Mongoose schema for Documents.
 * Defines the structure of a document metadata in the database.
 */
const documentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  type: {
    type: String,
    required: [true, 'Please specify the document type'],
    enum: ['CoC', 'CoP', 'Passport', 'Medical', 'STCW', 'Other', 'Discharge'],
  },
  filename: {
    type: String,
    required: true,
  },
  path: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  },
  uploadedAt: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

const Document = mongoose.model('Document', documentSchema);

export default Document;