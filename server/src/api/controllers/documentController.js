// src/controllers/documentController.js
import Document from '../models/Document.js';
import User from '../models/User.js';

/**
 * @description Upload a document and save its metadata.
 * @route POST /api/documents/upload
 * @access Private
 */
export const uploadDocument = async (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'Please upload a file' });
  }

  try {
    const { type } = req.body;
    if (!type) {
        return res.status(400).json({ success: false, message: 'Please specify the document type' });
    }

    const document = await Document.create({
      userId: req.user.id,
      type,
      filename: req.file.filename,
      path: req.file.path,
    });

    res.status(201).json({
      success: true,
      data: document,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * @description Get all documents for a specific user.
 * @route GET /api/documents/user/:userId
 * @access Private
 */
export const getDocumentsByUser = async (req, res, next) => {
  try {
    // Admins or the user themselves can view documents
    if (req.user.role !== 'admin' && req.user.id !== req.params.userId) {
        return res.status(403).json({ success: false, message: 'Not authorized to view these documents' });
    }

    const documents = await Document.find({ userId: req.params.userId });

    if (!documents) {
      return res.status(404).json({ success: false, message: 'No documents found for this user' });
    }

    res.status(200).json({
      success: true,
      count: documents.length,
      data: documents,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

/**
 * @description Verify (approve or reject) a document.
 * @route PATCH /api/documents/:id/verify
 * @access Private (Admin/Recruiter)
 */
export const verifyDocument = async (req, res, next) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }

    const { status } = req.body;
    if (!status || !['approved', 'rejected'].includes(status)) {
        return res.status(400).json({ success: false, message: 'Please provide a valid status (approved/rejected)' });
    }

    document.status = status;
    await document.save();

    res.status(200).json({
      success: true,
      data: document,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};